/* TypeScript file generated from TestHelpers.res by genType. */

/* eslint-disable */
/* tslint:disable */

const TestHelpersJS = require('./TestHelpers.res.js');

import type {ChainWeaveNFT_NFTBurned_event as Types_ChainWeaveNFT_NFTBurned_event} from './Types.gen';

import type {ChainWeaveNFT_NFTMinted_event as Types_ChainWeaveNFT_NFTMinted_event} from './Types.gen';

import type {ChainWeaveNFT_Transfer_event as Types_ChainWeaveNFT_Transfer_event} from './Types.gen';

import type {t as Address_t} from 'envio/src/Address.gen';

import type {t as TestHelpers_MockDb_t} from './TestHelpers_MockDb.gen';

/** The arguements that get passed to a "processEvent" helper function */
export type EventFunctions_eventProcessorArgs<event> = {
  readonly event: event; 
  readonly mockDb: TestHelpers_MockDb_t; 
  readonly chainId?: number
};

export type EventFunctions_eventProcessor<event> = (_1:EventFunctions_eventProcessorArgs<event>) => Promise<TestHelpers_MockDb_t>;

export type EventFunctions_MockBlock_t = {
  readonly hash?: string; 
  readonly number?: number; 
  readonly timestamp?: number
};

export type EventFunctions_MockTransaction_t = {};

export type EventFunctions_mockEventData = {
  readonly chainId?: number; 
  readonly srcAddress?: Address_t; 
  readonly logIndex?: number; 
  readonly block?: EventFunctions_MockBlock_t; 
  readonly transaction?: EventFunctions_MockTransaction_t
};

export type ChainWeaveNFT_NFTMinted_createMockArgs = {
  readonly tokenId?: bigint; 
  readonly owner?: Address_t; 
  readonly tokenURI?: string; 
  readonly timestamp?: bigint; 
  readonly mockEventData?: EventFunctions_mockEventData
};

export type ChainWeaveNFT_Transfer_createMockArgs = {
  readonly from?: Address_t; 
  readonly to?: Address_t; 
  readonly tokenId?: bigint; 
  readonly mockEventData?: EventFunctions_mockEventData
};

export type ChainWeaveNFT_NFTBurned_createMockArgs = {
  readonly tokenId?: bigint; 
  readonly owner?: Address_t; 
  readonly timestamp?: bigint; 
  readonly mockEventData?: EventFunctions_mockEventData
};

export const MockDb_createMockDb: () => TestHelpers_MockDb_t = TestHelpersJS.MockDb.createMockDb as any;

export const Addresses_mockAddresses: Address_t[] = TestHelpersJS.Addresses.mockAddresses as any;

export const Addresses_defaultAddress: Address_t = TestHelpersJS.Addresses.defaultAddress as any;

export const ChainWeaveNFT_NFTMinted_processEvent: EventFunctions_eventProcessor<Types_ChainWeaveNFT_NFTMinted_event> = TestHelpersJS.ChainWeaveNFT.NFTMinted.processEvent as any;

export const ChainWeaveNFT_NFTMinted_createMockEvent: (args:ChainWeaveNFT_NFTMinted_createMockArgs) => Types_ChainWeaveNFT_NFTMinted_event = TestHelpersJS.ChainWeaveNFT.NFTMinted.createMockEvent as any;

export const ChainWeaveNFT_Transfer_processEvent: EventFunctions_eventProcessor<Types_ChainWeaveNFT_Transfer_event> = TestHelpersJS.ChainWeaveNFT.Transfer.processEvent as any;

export const ChainWeaveNFT_Transfer_createMockEvent: (args:ChainWeaveNFT_Transfer_createMockArgs) => Types_ChainWeaveNFT_Transfer_event = TestHelpersJS.ChainWeaveNFT.Transfer.createMockEvent as any;

export const ChainWeaveNFT_NFTBurned_processEvent: EventFunctions_eventProcessor<Types_ChainWeaveNFT_NFTBurned_event> = TestHelpersJS.ChainWeaveNFT.NFTBurned.processEvent as any;

export const ChainWeaveNFT_NFTBurned_createMockEvent: (args:ChainWeaveNFT_NFTBurned_createMockArgs) => Types_ChainWeaveNFT_NFTBurned_event = TestHelpersJS.ChainWeaveNFT.NFTBurned.createMockEvent as any;

export const Addresses: { mockAddresses: Address_t[]; defaultAddress: Address_t } = TestHelpersJS.Addresses as any;

export const MockDb: { createMockDb: () => TestHelpers_MockDb_t } = TestHelpersJS.MockDb as any;

export const ChainWeaveNFT: {
  Transfer: {
    processEvent: EventFunctions_eventProcessor<Types_ChainWeaveNFT_Transfer_event>; 
    createMockEvent: (args:ChainWeaveNFT_Transfer_createMockArgs) => Types_ChainWeaveNFT_Transfer_event
  }; 
  NFTMinted: {
    processEvent: EventFunctions_eventProcessor<Types_ChainWeaveNFT_NFTMinted_event>; 
    createMockEvent: (args:ChainWeaveNFT_NFTMinted_createMockArgs) => Types_ChainWeaveNFT_NFTMinted_event
  }; 
  NFTBurned: {
    processEvent: EventFunctions_eventProcessor<Types_ChainWeaveNFT_NFTBurned_event>; 
    createMockEvent: (args:ChainWeaveNFT_NFTBurned_createMockArgs) => Types_ChainWeaveNFT_NFTBurned_event
  }
} = TestHelpersJS.ChainWeaveNFT as any;
