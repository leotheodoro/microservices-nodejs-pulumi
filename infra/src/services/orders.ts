import * as awsx from "@pulumi/awsx";
import * as pulumi from "@pulumi/pulumi";

import { ordersDockerImage } from "../images/orders";
import { cluster } from "../cluster";
import { amqpListener } from "./rabbitmq";
import { appLoadBalancer } from "../load-balancer";

const ordersTargetGroup = appLoadBalancer.createTargetGroup("orders-tg", {
  port: 3333,
  protocol: "HTTP",
  healthCheck: {
    path: "/health",
  },
});

export const ordersHttpListener = appLoadBalancer.createListener(
  "orders-listener",
  {
    port: 3333,
    protocol: "HTTP",
    targetGroup: ordersTargetGroup,
  },
);

export const ordersService = new awsx.classic.ecs.FargateService(
  "fargate-orders",
  {
    cluster,
    desiredCount: 1,
    waitForSteadyState: false,
    taskDefinitionArgs: {
      container: {
        image: ordersDockerImage.ref,
        cpu: 256,
        memory: 512,
        portMappings: [ordersHttpListener],
        environment: [
          {
            name: "BROKER_URL",
            value: pulumi.interpolate`amqp://admin:admin@${amqpListener.endpoint.hostname}:${amqpListener.endpoint.port}`,
          },
          {
            name: "DATABASE_URL",
            value: "ADD_DATABASE_URL_HERE",
          },
          {
            name: "OTEL_SERVICE_NAME",
            value: "orders",
          },
          {
            name: "OTEL_EXPORTER_OTLP_ENDPOINT",
            value: "ADD_OTEL_EXPORTER_OTLP_ENDPOINT_HERE",
          },
          {
            name: "OTEL_EXPORTER_OTLP_PROTOCOL",
            value: "http/protobuf",
          },
          {
            name: "OTEL_RESOURCE_ATTRIBUTES",
            value: "ADD_OTEL_RESOURCE_ATTRIBUTES_HERE",
          },
          {
            name: "OTEL_EXPORTER_OTLP_HEADERS",
            value: "ADD_OTEL_EXPORTER_OTLP_HEADERS_HERE",
          },
          {
            name: "OTEL_TRACES_EXPORTER",
            value: "otlp",
          },
          {
            name: "OTEL_NODE_RESOURCE_DETECTORS",
            value: "env,host,os",
          },
          {
            name: "OTEL_SERVICE_NAME",
            value: "orders",
          },
          {
            name: "OTEL_NODE_ENABLED_INSTRUMENTATIONS",
            value: "http,fastify,amqplib",
          },
        ],
      },
    },
  },
);
