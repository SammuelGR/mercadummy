/** Contract between the command handlers, which append events, and the projection, which consumes them. */

export type OutboxAggregateType = 'CATEGORY' | 'PRODUCT' | 'ORDER';

export type OutboxEventType =
  'CategoryUpserted' | 'ProductUpserted' | 'ProductStockChanged' | 'OrderPlaced' | 'ReprocessRequested';

export interface OutboxEvent {
  aggregateType: OutboxAggregateType;
  aggregateId: string;
  eventType: OutboxEventType;
}

/** An event locked by the worker for processing. */
export interface PendingOutboxEvent {
  id: bigint;
  aggregateType: OutboxAggregateType;
  aggregateId: string;
}
