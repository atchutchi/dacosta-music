import { findArtist } from "@/lib/artist-roster"
import { NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/auth"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createServerClient()
  const { id } = await params

  const { data, error } = await supabase
    .from("events")
    .select(
      `
      *,
      event_artists (
        artists:artist_id (
          id,
          name,
          slug
        )
      )
    `,
    )
    .eq("id", id)
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    ...data,
    event_artists: Array.isArray(data.event_artists)
      ? data.event_artists.filter(({ artists }) => artists && findArtist(artists.slug))
      : [],
  })
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createServerClient()

  const auth = await requireAdmin(supabase)
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.message }, { status: auth.status })
  }

  const { id } = await params
  const data = await request.json()

  const { artists, ...eventData } = data

  // Atualizar evento
  const { data: event, error } = await supabase.from("events").update(eventData).eq("id", id).select().single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Se houver artistas, atualizar relacionamentos
  if (artists && Array.isArray(artists)) {
    // Primeiro, remover relacionamentos existentes
    const { error: deleteError } = await supabase.from("event_artists").delete().eq("event_id", id)

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 })
    }

    // Depois, inserir novos relacionamentos
    if (artists.length > 0) {
      const eventArtists = artists.map((artistId: string) => ({
        event_id: id,
        artist_id: artistId,
      }))

      const { error: insertError } = await supabase.from("event_artists").insert(eventArtists)

      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 })
      }
    }
  }

  return NextResponse.json(event)
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createServerClient()

  const auth = await requireAdmin(supabase)
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.message }, { status: auth.status })
  }

  const { id } = await params
  const { error: relationError } = await supabase.from("event_artists").delete().eq("event_id", id)

  if (relationError) {
    return NextResponse.json({ error: relationError.message }, { status: 500 })
  }

  // Depois, remover o evento
  const { error } = await supabase.from("events").delete().eq("id", id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
