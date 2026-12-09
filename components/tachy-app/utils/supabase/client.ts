/*
 * Stand-in for the Supabase browser client. Reads come from the demo's sample
 * data; writes and realtime subscriptions do nothing.
 */
import { demoTables } from "../../demo/mockData";

type Row = Record<string, unknown>;

function query(table: string) {
  const rows = (demoTables[table] as Row[] | undefined) ?? [];
  let result: Row[] = [...rows];
  const builder = {
    select: () => builder,
    order: () => builder,
    limit: (n: number) => ((result = result.slice(0, n)), builder),
    eq: (col: string, val: unknown) => ((result = result.filter((r) => r[col] === undefined || r[col] === val)), builder),
    in: () => builder,
    update: () => builder,
    single: () => Promise.resolve({ data: result[0] ?? null, error: null }),
    then: (resolve: (v: { data: Row[]; error: null }) => unknown) => Promise.resolve({ data: result, error: null }).then(resolve),
  };
  return builder;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type Channel = { on: (event: string, filter: unknown, cb: (payload: { new: any }) => void) => Channel; subscribe: () => Channel };
const channel: Channel = { on: () => channel, subscribe: () => channel };

export function createClient() {
  return {
    auth: { getUser: async () => ({ data: { user: { id: "demo-user" } }, error: null }) },
    from: query as (table: string) => any,
    channel: (_name: string) => channel,
    removeChannel: (_c: Channel) => {},
  };
}
