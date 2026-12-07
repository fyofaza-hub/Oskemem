import { getSupabaseClient } from "@/lib/supabase";

export const eveningPlaceLimit = 24;

interface Candidate {
  id: string;
  name: string;
  address: string;
}

interface LocalEvening {
  id: string;
  title: string;
  expiresAt: string;
  places: Array<Candidate & { voters: string[] }>;
}

export interface SharedEvening extends Omit<LocalEvening, "places"> {
  places: Array<Candidate & { votes: number; voted: boolean }>;
}

function storageKey(id: string) {
  return `oskemen-evening:${id}`;
}

function readLocal(id: string): LocalEvening | null {
  const value = localStorage.getItem(storageKey(id));
  if (!value) return null;
  const evening: LocalEvening = JSON.parse(value);
  return Date.parse(evening.expiresAt) > Date.now() ? evening : null;
}

function writeLocal(evening: LocalEvening) {
  localStorage.setItem(storageKey(evening.id), JSON.stringify(evening));
}

export function getEveningVoter(): string {
  const key = "oskemen-evening-voter";
  const saved = localStorage.getItem(key);
  if (saved) return saved;
  const id = crypto.randomUUID();
  localStorage.setItem(key, id);
  return id;
}

export async function createEvening(title: string): Promise<string> {
  const client = getSupabaseClient();
  if (client) {
    const { data, error } = await client.rpc("create_shared_evening", { p_title: title });
    if (error) throw error;
    return data;
  }

  const id = crypto.randomUUID();
  writeLocal({ id, title, expiresAt: new Date(Date.now() + 30 * 86_400_000).toISOString(), places: [] });
  return id;
}

export async function readEvening(id: string, voter: string): Promise<SharedEvening | null> {
  const client = getSupabaseClient();
  if (client) {
    const { data, error } = await client.rpc("read_shared_evening", { p_evening: id, p_voter: voter });
    if (error) throw error;
    return data;
  }

  const evening = readLocal(id);
  if (!evening) return null;
  return {
    ...evening,
    places: evening.places.map(({ voters, ...place }) => ({
      ...place,
      votes: voters.length,
      voted: voters.includes(voter),
    })).sort((a, b) => b.votes - a.votes),
  };
}

export async function addEveningPlace(id: string, { id: placeId, name, address }: Candidate) {
  const candidate = { id: placeId, name: name.slice(0, 200), address: address.slice(0, 350) };
  const client = getSupabaseClient();
  if (client) {
    const { error } = await client.rpc("add_shared_evening_place", {
      p_evening: id, p_place: candidate.id, p_name: candidate.name, p_address: candidate.address,
    });
    if (error) throw error;
    return;
  }

  const evening = readLocal(id);
  if (!evening) throw new Error("Evening unavailable");
  if (evening.places.some((item) => item.id === candidate.id)) return;
  if (evening.places.length >= eveningPlaceLimit) throw new Error("Too many places");
  evening.places.push({ ...candidate, voters: [] });
  writeLocal(evening);
}

export async function voteForEveningPlace(id: string, placeId: string, voter: string, vote: boolean) {
  const client = getSupabaseClient();
  if (client) {
    const { error } = await client.rpc("vote_shared_evening_place", {
      p_evening: id, p_place: placeId, p_voter: voter, p_vote: vote,
    });
    if (error) throw error;
    return;
  }

  const evening = readLocal(id);
  const place = evening?.places.find((item) => item.id === placeId);
  if (!evening || !place) throw new Error("Place unavailable");
  place.voters = place.voters.filter((item) => item !== voter);
  if (vote) place.voters.push(voter);
  writeLocal(evening);
}
