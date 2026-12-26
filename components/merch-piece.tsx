"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Rotate3D } from "lucide-react"
import type { Edition } from "@/lib/merchandise"
import styles from "./merch.module.css"

export default function MerchPiece({ piece, index }: { piece: Edition; index: number }) {
  const [front, setFront] = useState(false)
  const { artist, show, price } = piece
  const label = `${artist} ${show}`
  const amount = new Intl.NumberFormat("en-IE", {
    style: "currency", currency: "EUR", minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
  }).format(price)

  return (
    <article data-stagger={index + 1} className={styles.piece} data-artist={artist}>
      <Link href={`/shop/product/${piece.slug}`} className={styles.productLink}
        aria-label={`Shop ${label} oversized T-shirt, ${amount}`}>
        <div className={styles.stage}>
          <div className={styles.shirt} data-side={front ? "front" : "back"}>
            {(["back", "front"] as const).map(side => (
              <Image key={side} src={piece[side]} alt={`${label} T-shirt, ${side}`}
                aria-hidden={front !== (side === "front")} fill quality={90}
                sizes="(max-width: 760px) 48vw, (max-width: 1440px) 31vw, 435px"
                className={styles[side]} />
            ))}
          </div>
        </div>
        <div className={styles.info}>
          <div><h3>{artist}</h3><span>{show}</span></div>
          <div className={styles.price}>{amount} <ArrowUpRight size={19} aria-hidden /></div>
        </div>
      </Link>
      <button type="button" className={styles.flip} onClick={() => setFront(!front)}
        aria-label={`Show ${front ? "back" : "front"} of ${label} T-shirt`}>
        <Rotate3D aria-hidden size={16} /> {front ? "View back" : "View front"}
      </button>
    </article>
  )
}
