import test from 'node:test';
import assert from 'node:assert/strict';

import * as gatewayClient from '@openclaw/gateway-client';
import * as gatewayClientReadiness from '@openclaw/gateway-client/readiness';
import * as gatewayProtocol from '@openclaw/gateway-protocol';
import * as gatewayProtocolSchema from '@openclaw/gateway-protocol/schema';
import * as pluginCore from 'openclaw/plugin-sdk/core';
import * as pluginRuntime from 'openclaw/plugin-sdk/runtime';
import * as pluginGatewayMethodRuntime from 'openclaw/plugin-sdk/gateway-method-runtime';

test('Checkpoint A public SDK imports resolve from the installed packages', () => {
  assert.equal(typeof gatewayClient.GatewayClient, 'function');
  assert.equal(typeof gatewayClientReadiness.startGatewayClientWithReadinessWait, 'function');

  assert.equal(gatewayProtocol.PROTOCOL_VERSION, 4);
  assert.equal(typeof gatewayProtocol.GatewayFrameSchema, 'object');
  assert.equal(typeof gatewayProtocol.ConnectParamsSchema, 'object');
  assert.equal(typeof gatewayProtocol.HelloOkSchema, 'object');
  assert.equal(typeof gatewayProtocolSchema.GatewayFrameSchema, 'object');

  assert.equal(typeof pluginCore.definePluginEntry, 'function');
  assert.equal(typeof pluginRuntime.createLoggerBackedRuntime, 'function');
  assert.equal(typeof pluginGatewayMethodRuntime.dispatchGatewayMethod, 'function');
});

test('public protocol schemas expose required Gateway frame structure', () => {
  assert.ok(Array.isArray(gatewayProtocol.ConnectParamsSchema.required));
  assert.ok(gatewayProtocol.ConnectParamsSchema.required.includes('minProtocol'));
  assert.ok(Array.isArray(gatewayProtocol.HelloOkSchema.required));
  assert.ok(gatewayProtocol.GatewayFrameSchema.anyOf.length > 0);
});
