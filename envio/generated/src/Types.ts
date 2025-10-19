// This file is to dynamically generate TS types
// which we can't get using GenType
// Use @genType.import to link the types back to ReScript code

import type { Logger, EffectCaller } from "envio";
import type * as Entities from "./db/Entities.gen.ts";

export type LoaderContext = {
  /**
   * Access the logger instance with event as a context. The logs will be displayed in the console and Envio Hosted Service.
   */
  readonly log: Logger;
  /**
   * Call the provided Effect with the given input.
   * Effects are the best for external calls with automatic deduplication, error handling and caching.
   * Define a new Effect using createEffect outside of the handler.
   */
  readonly effect: EffectCaller;
  /**
   * True when the handlers run in preload mode - in parallel for the whole batch.
   * Handlers run twice per batch of events, and the first time is the "preload" run
   * During preload entities aren't set, logs are ignored and exceptions are silently swallowed.
   * Preload mode is the best time to populate data to in-memory cache.
   * After preload the handler will run for the second time in sequential order of events.
   */
  readonly isPreload: boolean;
  readonly NFT: {
    /**
     * Load the entity NFT from the storage by ID.
     * If the entity is not found, returns undefined.
     */
    readonly get: (id: string) => Promise<Entities.NFT_t | undefined>,
    /**
     * Load the entity NFT from the storage by ID.
     * If the entity is not found, throws an error.
     */
    readonly getOrThrow: (id: string, message?: string) => Promise<Entities.NFT_t>,
    readonly getWhere: Entities.NFT_indexedFieldOperations,
    /**
     * Returns the entity NFT from the storage by ID.
     * If the entity is not found, creates it using provided parameters and returns it.
     */
    readonly getOrCreate: (entity: Entities.NFT_t) => Promise<Entities.NFT_t>,
    /**
     * Set the entity NFT in the storage.
     */
    readonly set: (entity: Entities.NFT_t) => void,
    /**
     * Delete the entity NFT from the storage.
     *
     * The 'deleteUnsafe' method is experimental and unsafe. You should manually handle all entity references after deletion to maintain database consistency.
     */
    readonly deleteUnsafe: (id: string) => void,
  }
  readonly PlatformStats: {
    /**
     * Load the entity PlatformStats from the storage by ID.
     * If the entity is not found, returns undefined.
     */
    readonly get: (id: string) => Promise<Entities.PlatformStats_t | undefined>,
    /**
     * Load the entity PlatformStats from the storage by ID.
     * If the entity is not found, throws an error.
     */
    readonly getOrThrow: (id: string, message?: string) => Promise<Entities.PlatformStats_t>,
    readonly getWhere: Entities.PlatformStats_indexedFieldOperations,
    /**
     * Returns the entity PlatformStats from the storage by ID.
     * If the entity is not found, creates it using provided parameters and returns it.
     */
    readonly getOrCreate: (entity: Entities.PlatformStats_t) => Promise<Entities.PlatformStats_t>,
    /**
     * Set the entity PlatformStats in the storage.
     */
    readonly set: (entity: Entities.PlatformStats_t) => void,
    /**
     * Delete the entity PlatformStats from the storage.
     *
     * The 'deleteUnsafe' method is experimental and unsafe. You should manually handle all entity references after deletion to maintain database consistency.
     */
    readonly deleteUnsafe: (id: string) => void,
  }
  readonly User: {
    /**
     * Load the entity User from the storage by ID.
     * If the entity is not found, returns undefined.
     */
    readonly get: (id: string) => Promise<Entities.User_t | undefined>,
    /**
     * Load the entity User from the storage by ID.
     * If the entity is not found, throws an error.
     */
    readonly getOrThrow: (id: string, message?: string) => Promise<Entities.User_t>,
    readonly getWhere: Entities.User_indexedFieldOperations,
    /**
     * Returns the entity User from the storage by ID.
     * If the entity is not found, creates it using provided parameters and returns it.
     */
    readonly getOrCreate: (entity: Entities.User_t) => Promise<Entities.User_t>,
    /**
     * Set the entity User in the storage.
     */
    readonly set: (entity: Entities.User_t) => void,
    /**
     * Delete the entity User from the storage.
     *
     * The 'deleteUnsafe' method is experimental and unsafe. You should manually handle all entity references after deletion to maintain database consistency.
     */
    readonly deleteUnsafe: (id: string) => void,
  }
};

export type HandlerContext = {
  /**
   * Access the logger instance with event as a context. The logs will be displayed in the console and Envio Hosted Service.
   */
  readonly log: Logger;
  /**
   * Call the provided Effect with the given input.
   * Effects are the best for external calls with automatic deduplication, error handling and caching.
   * Define a new Effect using createEffect outside of the handler.
   */
  readonly effect: EffectCaller;
  readonly NFT: {
    /**
     * Load the entity NFT from the storage by ID.
     * If the entity is not found, returns undefined.
     */
    readonly get: (id: string) => Promise<Entities.NFT_t | undefined>,
    /**
     * Load the entity NFT from the storage by ID.
     * If the entity is not found, throws an error.
     */
    readonly getOrThrow: (id: string, message?: string) => Promise<Entities.NFT_t>,
    /**
     * Returns the entity NFT from the storage by ID.
     * If the entity is not found, creates it using provided parameters and returns it.
     */
    readonly getOrCreate: (entity: Entities.NFT_t) => Promise<Entities.NFT_t>,
    /**
     * Set the entity NFT in the storage.
     */
    readonly set: (entity: Entities.NFT_t) => void,
    /**
     * Delete the entity NFT from the storage.
     *
     * The 'deleteUnsafe' method is experimental and unsafe. You should manually handle all entity references after deletion to maintain database consistency.
     */
    readonly deleteUnsafe: (id: string) => void,
  }
  readonly PlatformStats: {
    /**
     * Load the entity PlatformStats from the storage by ID.
     * If the entity is not found, returns undefined.
     */
    readonly get: (id: string) => Promise<Entities.PlatformStats_t | undefined>,
    /**
     * Load the entity PlatformStats from the storage by ID.
     * If the entity is not found, throws an error.
     */
    readonly getOrThrow: (id: string, message?: string) => Promise<Entities.PlatformStats_t>,
    /**
     * Returns the entity PlatformStats from the storage by ID.
     * If the entity is not found, creates it using provided parameters and returns it.
     */
    readonly getOrCreate: (entity: Entities.PlatformStats_t) => Promise<Entities.PlatformStats_t>,
    /**
     * Set the entity PlatformStats in the storage.
     */
    readonly set: (entity: Entities.PlatformStats_t) => void,
    /**
     * Delete the entity PlatformStats from the storage.
     *
     * The 'deleteUnsafe' method is experimental and unsafe. You should manually handle all entity references after deletion to maintain database consistency.
     */
    readonly deleteUnsafe: (id: string) => void,
  }
  readonly User: {
    /**
     * Load the entity User from the storage by ID.
     * If the entity is not found, returns undefined.
     */
    readonly get: (id: string) => Promise<Entities.User_t | undefined>,
    /**
     * Load the entity User from the storage by ID.
     * If the entity is not found, throws an error.
     */
    readonly getOrThrow: (id: string, message?: string) => Promise<Entities.User_t>,
    /**
     * Returns the entity User from the storage by ID.
     * If the entity is not found, creates it using provided parameters and returns it.
     */
    readonly getOrCreate: (entity: Entities.User_t) => Promise<Entities.User_t>,
    /**
     * Set the entity User in the storage.
     */
    readonly set: (entity: Entities.User_t) => void,
    /**
     * Delete the entity User from the storage.
     *
     * The 'deleteUnsafe' method is experimental and unsafe. You should manually handle all entity references after deletion to maintain database consistency.
     */
    readonly deleteUnsafe: (id: string) => void,
  }
};
