import * as awsx from "@pulumi/awsx";

// Cluster defaults to the account "default VPC"; many accounts have none in a region.
// A small VPC with public subnets matches Fargate's default assignPublicIp and avoids NAT cost.
export const vpc = new awsx.classic.ec2.Vpc("orders-vpc", {
  subnets: [{ type: "public" }],
});

export const cluster = new awsx.classic.ecs.Cluster("orders-cluster", { vpc });
