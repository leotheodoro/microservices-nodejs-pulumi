import * as awsx from "@pulumi/awsx";
import { cluster, vpc } from "./cluster";

export const appLoadBalancer = new awsx.classic.lb.ApplicationLoadBalancer(
  "app-load-balancer",
  {
    vpc,
    securityGroups: cluster.securityGroups,
  },
);

export const networkLoadBalancer = new awsx.classic.lb.NetworkLoadBalancer(
  "network-load-balancer",
  {
    vpc,
    subnets: cluster.vpc.publicSubnetIds,
  },
);
