/* TypeScript file generated from Handlers.res by genType. */

/* eslint-disable */
/* tslint:disable */

const HandlersJS = require('./Handlers.res.js');

import type {ChainWeaveNFT_NFTBurned_eventFilters as Types_ChainWeaveNFT_NFTBurned_eventFilters} from './Types.gen';

import type {ChainWeaveNFT_NFTBurned_event as Types_ChainWeaveNFT_NFTBurned_event} from './Types.gen';

import type {ChainWeaveNFT_NFTMinted_eventFilters as Types_ChainWeaveNFT_NFTMinted_eventFilters} from './Types.gen';

import type {ChainWeaveNFT_NFTMinted_event as Types_ChainWeaveNFT_NFTMinted_event} from './Types.gen';

import type {ChainWeaveNFT_Transfer_eventFilters as Types_ChainWeaveNFT_Transfer_eventFilters} from './Types.gen';

import type {ChainWeaveNFT_Transfer_event as Types_ChainWeaveNFT_Transfer_event} from './Types.gen';

import type {HandlerTypes_eventConfig as Types_HandlerTypes_eventConfig} from './Types.gen';

import type {chain as Types_chain} from './Types.gen';

import type {contractRegistrations as Types_contractRegistrations} from './Types.gen';

import type {fnWithEventConfig as Types_fnWithEventConfig} from './Types.gen';

import type {genericContractRegisterArgs as Internal_genericContractRegisterArgs} from 'envio/src/Internal.gen';

import type {genericContractRegister as Internal_genericContractRegister} from 'envio/src/Internal.gen';

import type {genericHandlerArgs as Internal_genericHandlerArgs} from 'envio/src/Internal.gen';

import type {genericHandlerWithLoader as Internal_genericHandlerWithLoader} from 'envio/src/Internal.gen';

import type {genericHandler as Internal_genericHandler} from 'envio/src/Internal.gen';

import type {genericLoaderArgs as Internal_genericLoaderArgs} from 'envio/src/Internal.gen';

import type {genericLoader as Internal_genericLoader} from 'envio/src/Internal.gen';

import type {handlerContext as Types_handlerContext} from './Types.gen';

import type {loaderContext as Types_loaderContext} from './Types.gen';

import type {onBlockArgs as Envio_onBlockArgs} from 'envio/src/Envio.gen';

import type {onBlockOptions as Envio_onBlockOptions} from 'envio/src/Envio.gen';

export const ChainWeaveNFT_NFTMinted_contractRegister: Types_fnWithEventConfig<Internal_genericContractRegister<Internal_genericContractRegisterArgs<Types_ChainWeaveNFT_NFTMinted_event,Types_contractRegistrations>>,Types_HandlerTypes_eventConfig<Types_ChainWeaveNFT_NFTMinted_eventFilters>> = HandlersJS.ChainWeaveNFT.NFTMinted.contractRegister as any;

export const ChainWeaveNFT_NFTMinted_handler: Types_fnWithEventConfig<Internal_genericHandler<Internal_genericHandlerArgs<Types_ChainWeaveNFT_NFTMinted_event,Types_handlerContext,void>>,Types_HandlerTypes_eventConfig<Types_ChainWeaveNFT_NFTMinted_eventFilters>> = HandlersJS.ChainWeaveNFT.NFTMinted.handler as any;

export const ChainWeaveNFT_NFTMinted_handlerWithLoader: <loaderReturn>(_1:Internal_genericHandlerWithLoader<Internal_genericLoader<Internal_genericLoaderArgs<Types_ChainWeaveNFT_NFTMinted_event,Types_loaderContext>,loaderReturn>,Internal_genericHandler<Internal_genericHandlerArgs<Types_ChainWeaveNFT_NFTMinted_event,Types_handlerContext,loaderReturn>>,Types_ChainWeaveNFT_NFTMinted_eventFilters>) => void = HandlersJS.ChainWeaveNFT.NFTMinted.handlerWithLoader as any;

export const ChainWeaveNFT_Transfer_contractRegister: Types_fnWithEventConfig<Internal_genericContractRegister<Internal_genericContractRegisterArgs<Types_ChainWeaveNFT_Transfer_event,Types_contractRegistrations>>,Types_HandlerTypes_eventConfig<Types_ChainWeaveNFT_Transfer_eventFilters>> = HandlersJS.ChainWeaveNFT.Transfer.contractRegister as any;

export const ChainWeaveNFT_Transfer_handler: Types_fnWithEventConfig<Internal_genericHandler<Internal_genericHandlerArgs<Types_ChainWeaveNFT_Transfer_event,Types_handlerContext,void>>,Types_HandlerTypes_eventConfig<Types_ChainWeaveNFT_Transfer_eventFilters>> = HandlersJS.ChainWeaveNFT.Transfer.handler as any;

export const ChainWeaveNFT_Transfer_handlerWithLoader: <loaderReturn>(_1:Internal_genericHandlerWithLoader<Internal_genericLoader<Internal_genericLoaderArgs<Types_ChainWeaveNFT_Transfer_event,Types_loaderContext>,loaderReturn>,Internal_genericHandler<Internal_genericHandlerArgs<Types_ChainWeaveNFT_Transfer_event,Types_handlerContext,loaderReturn>>,Types_ChainWeaveNFT_Transfer_eventFilters>) => void = HandlersJS.ChainWeaveNFT.Transfer.handlerWithLoader as any;

export const ChainWeaveNFT_NFTBurned_contractRegister: Types_fnWithEventConfig<Internal_genericContractRegister<Internal_genericContractRegisterArgs<Types_ChainWeaveNFT_NFTBurned_event,Types_contractRegistrations>>,Types_HandlerTypes_eventConfig<Types_ChainWeaveNFT_NFTBurned_eventFilters>> = HandlersJS.ChainWeaveNFT.NFTBurned.contractRegister as any;

export const ChainWeaveNFT_NFTBurned_handler: Types_fnWithEventConfig<Internal_genericHandler<Internal_genericHandlerArgs<Types_ChainWeaveNFT_NFTBurned_event,Types_handlerContext,void>>,Types_HandlerTypes_eventConfig<Types_ChainWeaveNFT_NFTBurned_eventFilters>> = HandlersJS.ChainWeaveNFT.NFTBurned.handler as any;

export const ChainWeaveNFT_NFTBurned_handlerWithLoader: <loaderReturn>(_1:Internal_genericHandlerWithLoader<Internal_genericLoader<Internal_genericLoaderArgs<Types_ChainWeaveNFT_NFTBurned_event,Types_loaderContext>,loaderReturn>,Internal_genericHandler<Internal_genericHandlerArgs<Types_ChainWeaveNFT_NFTBurned_event,Types_handlerContext,loaderReturn>>,Types_ChainWeaveNFT_NFTBurned_eventFilters>) => void = HandlersJS.ChainWeaveNFT.NFTBurned.handlerWithLoader as any;

/** Register a Block Handler. It'll be called for every block by default. */
export const onBlock: (_1:Envio_onBlockOptions<Types_chain>, _2:((_1:Envio_onBlockArgs<Types_handlerContext>) => Promise<void>)) => void = HandlersJS.onBlock as any;

export const ChainWeaveNFT: {
  Transfer: {
    handlerWithLoader: <loaderReturn>(_1:Internal_genericHandlerWithLoader<Internal_genericLoader<Internal_genericLoaderArgs<Types_ChainWeaveNFT_Transfer_event,Types_loaderContext>,loaderReturn>,Internal_genericHandler<Internal_genericHandlerArgs<Types_ChainWeaveNFT_Transfer_event,Types_handlerContext,loaderReturn>>,Types_ChainWeaveNFT_Transfer_eventFilters>) => void; 
    handler: Types_fnWithEventConfig<Internal_genericHandler<Internal_genericHandlerArgs<Types_ChainWeaveNFT_Transfer_event,Types_handlerContext,void>>,Types_HandlerTypes_eventConfig<Types_ChainWeaveNFT_Transfer_eventFilters>>; 
    contractRegister: Types_fnWithEventConfig<Internal_genericContractRegister<Internal_genericContractRegisterArgs<Types_ChainWeaveNFT_Transfer_event,Types_contractRegistrations>>,Types_HandlerTypes_eventConfig<Types_ChainWeaveNFT_Transfer_eventFilters>>
  }; 
  NFTMinted: {
    handlerWithLoader: <loaderReturn>(_1:Internal_genericHandlerWithLoader<Internal_genericLoader<Internal_genericLoaderArgs<Types_ChainWeaveNFT_NFTMinted_event,Types_loaderContext>,loaderReturn>,Internal_genericHandler<Internal_genericHandlerArgs<Types_ChainWeaveNFT_NFTMinted_event,Types_handlerContext,loaderReturn>>,Types_ChainWeaveNFT_NFTMinted_eventFilters>) => void; 
    handler: Types_fnWithEventConfig<Internal_genericHandler<Internal_genericHandlerArgs<Types_ChainWeaveNFT_NFTMinted_event,Types_handlerContext,void>>,Types_HandlerTypes_eventConfig<Types_ChainWeaveNFT_NFTMinted_eventFilters>>; 
    contractRegister: Types_fnWithEventConfig<Internal_genericContractRegister<Internal_genericContractRegisterArgs<Types_ChainWeaveNFT_NFTMinted_event,Types_contractRegistrations>>,Types_HandlerTypes_eventConfig<Types_ChainWeaveNFT_NFTMinted_eventFilters>>
  }; 
  NFTBurned: {
    handlerWithLoader: <loaderReturn>(_1:Internal_genericHandlerWithLoader<Internal_genericLoader<Internal_genericLoaderArgs<Types_ChainWeaveNFT_NFTBurned_event,Types_loaderContext>,loaderReturn>,Internal_genericHandler<Internal_genericHandlerArgs<Types_ChainWeaveNFT_NFTBurned_event,Types_handlerContext,loaderReturn>>,Types_ChainWeaveNFT_NFTBurned_eventFilters>) => void; 
    handler: Types_fnWithEventConfig<Internal_genericHandler<Internal_genericHandlerArgs<Types_ChainWeaveNFT_NFTBurned_event,Types_handlerContext,void>>,Types_HandlerTypes_eventConfig<Types_ChainWeaveNFT_NFTBurned_eventFilters>>; 
    contractRegister: Types_fnWithEventConfig<Internal_genericContractRegister<Internal_genericContractRegisterArgs<Types_ChainWeaveNFT_NFTBurned_event,Types_contractRegistrations>>,Types_HandlerTypes_eventConfig<Types_ChainWeaveNFT_NFTBurned_eventFilters>>
  }
} = HandlersJS.ChainWeaveNFT as any;
