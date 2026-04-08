import { ordersService } from "./src/services/orders";
import { rabbitMQService } from "./src/services/rabbitmq";
import { kongService } from "./src/services/kong";
import { appLoadBalancer } from "./src/load-balancer";
import * as pulumi from "@pulumi/pulumi";

export const ordersIds = ordersService.service.id;
export const rabbitMQIds = rabbitMQService.service.id;
export const kongIds = kongService.service.id;
export const rabbitMQAdminUrl = pulumi.interpolate`http://${appLoadBalancer.listeners[0].endpoint.hostname}:15672`;
