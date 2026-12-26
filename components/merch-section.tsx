import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { Anton } from "next/font/google"
import { ArrowUpRight } from "lucide-react"
import { createServerClient } from "@/lib/supabase/server"
import { availableEditions, editions } from "@/lib/merchandise"
import MerchPiece from "./merch-piece"
import styles from "./merch.module.css"

const display = Anton({ weight: "400", subsets: ["latin"], display: "swap", preload: false })

async function getEditions() {
  try {
    const db = await createServerClient()
    const { data, error } = await db.from("products")
      .select("slug, price, stock_quantity, sizes, stock_by_size")
      .eq("active", true)
      .eq("featured", true)
      .in("slug", editions.map(item => item.slug))
      .abortSignal(AbortSignal.timeout(4500))
    return error ? [] : availableEditions(data ?? [])
  } catch {
    return []
  }
}

async function Collection() {
  const pieces = await getEditions()
  return (
    <div className={styles.layout} data-count={pieces.length}>
      <div className={styles.copy} data-reveal>
        <p className={styles.eyebrow}>Official merch</p>
        <h2 className={display.className} id="merch-title">
          {pieces.length ? <>Limited <span>{pieces.length > 1 ? "editions" : "edition"}</span></> : <>Da Costa <span>Music</span></>}
        </h2>
        {pieces.length > 0 && <p className={styles.note}>Oversized fit. 100% cotton.</p>}
      </div>
      {pieces.length > 0 && (
        <div className={styles.products}>
          {pieces.map((piece, index) => <MerchPiece key={piece.slug} piece={piece} index={index} />)}
        </div>
      )}
      <Link href="/shop" className={styles.shop}>
        Shop all merch <ArrowUpRight size={20} aria-hidden />
      </Link>
    </div>
  )
}

export default function MerchSection() {
  return (
    <section id="merch" aria-labelledby="merch-title" className={styles.section}>
      <Image src="/images/crowd-lights.webp" alt="" fill sizes="100vw" className={styles.crowd} />
      <Suspense fallback={<div className={styles.loading} aria-busy="true"><h2 id="merch-title" className="sr-only">Official merch</h2></div>}>
        <Collection />
      </Suspense>
    </section>
  )
}
