"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Mail, Instagram, Youtube, Facebook } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { motion } from "framer-motion"
import { useSearchParams } from 'next/navigation'
import { BOOKING_OPTIONS, getContactContext } from '@/lib/contact-context'
import ContactCheck from "@/components/contact-check"
import { readBrowserCsrfToken, withCsrfHeaders } from "@/lib/fetch-with-csrf"

export default function ContactSection({ sitekey, nonce, preview }: {
  sitekey: string
  nonce: string
  preview: boolean
}) {
  const [token, setToken] = useState("")
  const [attempt, setAttempt] = useState(0)
  const searchParams = useSearchParams()
  const contactQuery = searchParams.toString()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    title: "",
    message: "",
    selectedArtists: [] as string[],
  })
  useEffect(() => {
    const context = getContactContext(contactQuery)
    if (context) setFormData(previous=>({...previous,title:context.subject,selectedArtists:context.artists,message:previous.message || context.message}))
  }, [contactQuery])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  const handleSelectChange = (value: string) => {
    // O select nativo oculto do Radix pode emitir '' ao montar dentro do formulário.
    // Nenhuma opção de assunto tem esse valor. Não apagar o contexto recebido do URL.
    if (!['booking','collaboration','press','other'].includes(value)) return
    setFormData((prev) => ({
      ...prev,
      title: value,
      // Clear selectedArtists if changing away from booking
      selectedArtists: value === "booking" ? prev.selectedArtists : []
    }))

    // Clear error when user selects
    if (errors.title) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors.title
        return newErrors
      })
    }
  }

  const handleArtistCheckbox = (artist: string) => {
    setFormData((prev) => {
      const isSelected = prev.selectedArtists.includes(artist)
      const newSelectedArtists = isSelected
        ? prev.selectedArtists.filter((a) => a !== artist)
        : [...prev.selectedArtists, artist]

      return { ...prev, selectedArtists: newSelectedArtists }
    })

    // Clear error when user selects an artist
    if (errors.artists) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors.artists
        return newErrors
      })
    }
  }

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {}

    if (!formData.name.trim()) {
      newErrors.name = "Name is required"
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required"
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = "Email is invalid"
    }

    if (!formData.title) {
      newErrors.title = "Please select a subject"
    }

    // Validate artist selection when booking is selected
    if (formData.title === "booking" && formData.selectedArtists.length === 0) {
      newErrors.artists = "Please select at least one artist"
    }

    if (!formData.message.trim()) {
      newErrors.message = "Message is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (isSubmitting || !validateForm() || !token) return
    setIsSubmitting(true)
    try {
      if (!readBrowserCsrfToken()) await fetch("/api/csrf", { credentials: "same-origin" })
      const response = await fetch("/api/contact", withCsrfHeaders({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, token }),
      }))
      if (response.status === 429) {
        setErrors({ form: "Please wait a minute before trying again." })
        return
      }
      if (!response.ok) throw new Error()
      const result = await response.json()
      if (preview ? result.preview !== true : result.success !== true) throw new Error()
      setIsSubmitted(true)
      setFormData({ name: "", email: "", title: "", message: "", selectedArtists: [] })
    } catch {
      setErrors({ form: "We couldn't confirm delivery. Try again or email bookings@dacosta-music.com." })
    } finally {
      setToken("")
      setAttempt(n => n + 1)
      setIsSubmitting(false)
    }
  }

  return (
    <section data-reveal id="contact" className="py-20 bg-black">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <motion.h2
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-3xl md:text-4xl font-bold mb-4"
          >
            Get In Touch
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-white/80 max-w-2xl mx-auto"
          >
            Whether you're interested in booking one of our artists, exploring collaboration opportunities, or simply
            want to connect, we'd love to hear from you.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <h3 className="text-2xl font-semibold mb-6">Contact Information</h3>
            <div className="space-y-6">
              <div className="flex items-start">
                <Mail className="h-6 w-6 mr-4 text-white/60" />
                <div>
                  <p className="font-medium">Email Us</p>
                  <a href="mailto:bookings@dacosta-music.com" className="text-white/80 hover:text-white">
                    bookings@dacosta-music.com
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-12">
              <h3 className="text-2xl font-semibold mb-6">Follow Us</h3>
              <div className="flex space-x-4">
                <motion.a
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  href="https://www.instagram.com/dacosta_music"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="h-10 w-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10"
                >
                  <Instagram className="h-5 w-5" />
                </motion.a>
                <motion.a
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  href="https://x.com/dacostamusicofc"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X (Twitter)"
                  className="h-10 w-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
                    <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
                  </svg>
                </motion.a>
                <motion.a
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  href="https://www.facebook.com/dacostamusicofc/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="h-10 w-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10"
                >
                  <Facebook className="h-5 w-5" />
                </motion.a>
                <motion.a
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  href="https://youtube.com/@dacostamusicofc"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="h-10 w-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10"
                >
                  <Youtube className="h-5 w-5" />
                </motion.a>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h3 className="text-2xl font-semibold mb-6">Send Us a Message</h3>

            {isSubmitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/5 rounded-lg p-8 text-center"
              >
                <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-white/10 mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-green-400"
                  >
                    <path d="M20 6l-11 11l-5 -5"></path>
                  </svg>
                </div>
                <h4 className="text-xl font-bold mb-2">{preview ? "Verification passed" : "Message Sent Successfully!"}</h4>
                <p className="text-white/80 mb-6">
                  {preview ? "Local preview. No email was sent." : "Thank you for reaching out to us. We'll get back to you as soon as possible."}
                </p>
                <Button onClick={() => setIsSubmitted(false)} className="bg-white text-black hover:bg-white/90">
                  Send Another Message
                </Button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {errors.form && (
                  <div role="alert" className="bg-red-900/50 border border-red-500 text-red-100 px-4 py-3 rounded-md">
                    {errors.form}
                  </div>
                )}

                <div>
                  <label htmlFor="name" className="block text-sm font-medium mb-2">
                    Name
                  </label>
                  <Input
                    id="name"
                    name="name"
                    maxLength={120}
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    className={`bg-white/5 border-white/10 focus:border-white ${errors.name ? "border-red-500" : ""}`}
                  />
                  {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-2">
                    Email
                  </label>
                  <Input
                    id="email"
                    name="email"
                    maxLength={254}
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Your email"
                    className={`bg-white/5 border-white/10 focus:border-white ${errors.email ? "border-red-500" : ""}`}
                  />
                  {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
                </div>
                <div>
                  <label htmlFor="title" className="block text-sm font-medium mb-2">
                    Subject
                  </label>
                  <Select value={formData.title} onValueChange={handleSelectChange}>
                    <SelectTrigger id="title" className={`bg-white/5 border-white/10 ${errors.title ? "border-red-500" : ""}`}>
                      <SelectValue placeholder="Select a subject" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="booking">Artist Booking</SelectItem>
                      <SelectItem value="collaboration">Collaboration</SelectItem>
                      <SelectItem value="press">Press Inquiry</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <input type="hidden" name="title" value={formData.title} />
                  <input type="hidden" name="artists" value={formData.selectedArtists.join(", ")} />
                  {errors.title && <p className="mt-1 text-sm text-red-500">{errors.title}</p>}
                </div>
                {formData.title === "booking" && (
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Select Artist(s)
                    </label>
                    <div className="space-y-2 bg-white/5 border border-white/10 rounded-md p-4">
                      {Object.values(BOOKING_OPTIONS).map((artist) => (
                        <label key={artist} className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.selectedArtists.includes(artist)}
                            onChange={() => handleArtistCheckbox(artist)}
                            className="rounded border-white/20 bg-white/5 text-white focus:ring-white focus:ring-offset-0"
                          />
                          <span className="text-white">{artist}</span>
                        </label>
                      ))}
                    </div>
                    {errors.artists && <p className="mt-1 text-sm text-red-500">{errors.artists}</p>}
                  </div>
                )}
                <div>
                  <label htmlFor="message" className="block text-sm font-medium mb-2">
                    Message
                  </label>
                  <Textarea
                    id="message"
                    name="message"
                    maxLength={5000}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Your message"
                    className={`min-h-[150px] bg-white/5 border-white/10 focus:border-white ${errors.message ? "border-red-500" : ""}`}
                  />
                  {errors.message && <p className="mt-1 text-sm text-red-500">{errors.message}</p>}
                </div>
                <ContactCheck key={attempt} sitekey={sitekey} nonce={nonce} onToken={setToken} />
                {preview && <p className="text-sm text-white/75">Local preview. This form will verify your request without sending email.</p>}
                <Button type="submit" className="w-full bg-white text-black hover:bg-white/90" disabled={isSubmitting || !token}>
                  {isSubmitting ? (
                    <>
                      <svg
                        className="mr-2 h-4 w-4 animate-spin"
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                      </svg>
                      Sending...
                    </>
                  ) : (
                    "Send Message"
                  )}
                </Button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
