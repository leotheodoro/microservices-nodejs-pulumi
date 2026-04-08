import * as awsx from "@pulumi/awsx";

import * as pulumi from "@pulumi/pulumi";

import { cluster } from "../cluster";
import { appLoadBalancer } from "../load-balancer";
import { kongDockerImage } from "../images/kong";
import { ordersHttpListener } from "./orders";

const proxyTargetGroup = appLoadBalancer.createTargetGroup("proxy-tg", {
  port: 8000,
  protocol: "HTTP",
  healthCheck: {
    path: "/orders/health",
    protocol: "HTTP",
  },
});

export const proxyHttpListener = appLoadBalancer.createListener(
  "proxy-listener",
  {
    port: 80,
    protocol: "HTTP",
    targetGroup: proxyTargetGroup,
  },
);

const adminTargetGroup = appLoadBalancer.createTargetGroup("admin-tg", {
  port: 8002,
  protocol: "HTTP",
  healthCheck: {
    path: "/",
    protocol: "HTTP",
  },
});

export const adminHttpListener = appLoadBalancer.createListener(
  "admin-listener",
  {
    port: 8002,
    protocol: "HTTP",
    targetGroup: adminTargetGroup,
  },
);

const adminApiTargetGroup = appLoadBalancer.createTargetGroup("adminApi-tg", {
  port: 8001,
  protocol: "HTTP",
  healthCheck: {
    path: "/",
    protocol: "HTTP",
  },
});

export const adminApiHttpListener = appLoadBalancer.createListener(
  "adminApi-listener",
  {
    port: 8001,
    protocol: "HTTP",
    targetGroup: adminApiTargetGroup,
  },
);

export const kongService = new awsx.classic.ecs.FargateService("fargate-kong", {
  cluster,
  desiredCount: 1,
  waitForSteadyState: false,
  taskDefinitionArgs: {
    container: {
      image: kongDockerImage.ref,
      cpu: 256,
      memory: 512,
      portMappings: [
        proxyHttpListener,
        adminHttpListener,
        adminApiHttpListener,
      ],
      environment: [
        { name: "KONG_DATABASE", value: "off" },
        { name: "KONG_ADMIN_LISTEN", value: "0.0.0.0:8001" },
        {
          name: "ORDERS_SERVICE_URL",
          value: pulumi.interpolate`http://${ordersHttpListener.endpoint.hostname}:${ordersHttpListener.endpoint.port}`,
        },
      ],
    },
  },
});
