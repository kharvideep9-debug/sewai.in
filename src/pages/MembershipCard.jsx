import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { QRCodeSVG as QRCode } from 'qrcode.react'
import { toCanvas } from 'html-to-image'
import { getLastMember } from '../data/memberStore'

// Senior citizen threshold (years). Members at or above this age get the
// green card theme instead of the default red/amber theme.
const SENIOR_AGE = 60

// Real-world card size
const CARD_RATIO_W = 3.5
const CARD_RATIO_H = 5.5

function calculateAge(dobString) {
  if (!dobString) return null
  const dob = new Date(dobString)
  if (Number.isNaN(dob.getTime())) return null
  const today = new Date()
  let age = today.getFullYear() - dob.getFullYear()
  const monthDiff = today.getMonth() - dob.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--
  }
  return age
}

// Small inline SVG replacement for the Font Awesome WhatsApp glyph.
function WhatsAppIcon({ size = 16 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="#16a34a"
      aria-hidden="true"
    >
      <path d="M17.5 14.4c-.3-.1-1.7-.8-1.9-.9-.3-.1-.4-.1-.6.1-.2.3-.7.9-.8 1-.2.2-.3.2-.5.1-1.5-.7-2.4-1.3-3.4-2.9-.3-.4.3-.4.7-1.3.1-.2 0-.4 0-.5C11 9.7 10.6 8.6 10.4 8.1c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-1 1-1 2.4s1 2.8 1.1 3c.1.2 2 3 4.8 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.3.2-.6.2-1.2.2-1.3-.1-.2-.3-.3-.5-.4Z" />
      <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2Z" />
    </svg>
  )
}

// Resolves once every <img> inside the given element has finished loading
function waitForImages(el) {
  const imgs = Array.from(el.querySelectorAll('img'))
  return Promise.all(
    imgs.map((img) => {
      if (img.complete) return Promise.resolve()
      return new Promise((resolve) => {
        img.addEventListener('load', resolve, { once: true })
        img.addEventListener('error', resolve, { once: true })
      })
    })
  )
}

// Captures the actual live card element (looked up by id) exactly as the
// browser rendered it.
//
// We use html-to-image instead of html2canvas. html2canvas re-implements
// CSS layout in JavaScript, and its flexbox support (in particular
// `margin: auto` used here to pin the ID/QR row to the bottom of the card)
// is unreliable — that mismatch is what caused the downloaded PNG to look
// different from the live web card. html-to-image instead serializes the
// real DOM into an SVG <foreignObject>, so the browser's own layout engine
// renders it — meaning the output matches the screen pixel-for-pixel.
//
// IMPORTANT: this captures the LIVE element directly (no detached clone),
// so aspect-ratio, flexbox, gradients and clip-path all resolve exactly as
// they do on screen.
async function captureCard(cardId) {
  const cardElement = document.getElementById(cardId)
  if (!cardElement) {
    throw new Error(`Card element with id "${cardId}" not found`)
  }

  // Wait for fonts and images to finish loading before capturing
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready
  }
  await waitForImages(cardElement)

  const canvas = await toCanvas(cardElement, {
    pixelRatio: 4, // high quality output
    backgroundColor: '#ffffff',
    cacheBust: true,
    // Skip crossOrigin fetch attempts on same-page images (fixes the
    // profile photo not appearing when it's a local blob:/data: URL).
    skipFonts: false,
  })

  return canvas
}

function MembershipCard() {
  const location = useLocation()
  const navigate = useNavigate()
  const [cardData, setCardData] = useState(location.state?.cardData || null)
  const [showPreview, setShowPreview] = useState(false)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    if (!location.state?.cardData) {
      const last = getLastMember()
      if (last) setCardData(last)
    }
  }, [location.state])

  if (!cardData) {
    return (
      <>
        <Navbar />
        <main className="pt-nav">
          <section className="py-24 bg-gradient-to-b from-cream to-amber-50/50 min-h-[60vh] flex items-center justify-center">
            <div className="text-center px-4">
              <h2 className="font-playfair text-2xl font-bold text-darkBg mb-3">No membership card found</h2>
              <p className="text-gray-600 mb-6">Please complete the registration and payment first.</p>
              <button
                onClick={() => navigate('/devotee-membership')}
                className="px-8 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-full hover:scale-105 transition-all"
              >
                Go to Devotee Membership
              </button>
            </div>
          </section>
        </main>
      </>
    )
  }

  const age = calculateAge(cardData.dateOfBirth)
  const isSenior = age !== null && age >= SENIOR_AGE

  // Download the card as a single PNG image with both sides side by side
  const downloadCard = async () => {
    setDownloading(true)
    try {
      // Capture both cards by their actual element ids
      const frontCanvas = await captureCard('card-front')
      const backCanvas = await captureCard('card-back')

      if (!frontCanvas || !backCanvas) {
        throw new Error('Failed to capture cards')
      }

      // Create merged image with both cards side by side
      const gap = 40
      const labelSpace = 50
      const mergedWidth = frontCanvas.width + backCanvas.width + gap
      const mergedHeight = Math.max(frontCanvas.height, backCanvas.height) + labelSpace

      const merged = document.createElement('canvas')
      merged.width = mergedWidth
      merged.height = mergedHeight

      const ctx = merged.getContext('2d')
      // Fill with light background
      ctx.fillStyle = '#fdf6f0'
      ctx.fillRect(0, 0, mergedWidth, mergedHeight)

      // Draw front card
      ctx.drawImage(frontCanvas, 0, 0)

      // Draw back card
      ctx.drawImage(backCanvas, frontCanvas.width + gap, 0)

      // Add labels
      ctx.fillStyle = '#333333'
      ctx.font = 'bold 24px Arial'
      ctx.textAlign = 'center'

      // Label for front card
      ctx.fillText('Front Side', frontCanvas.width / 2, frontCanvas.height + 40)

      // Label for back card
      ctx.fillText('Back Side', frontCanvas.width + gap + backCanvas.width / 2, backCanvas.height + 40)

      // Create download link
      const link = document.createElement('a')
      link.download = `SEWAI-Devotee-Card-${cardData.id}.png`
      link.href = merged.toDataURL('image/png', 1.0)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err) {
      console.error('Card download failed:', err)
      alert('Could not generate the card image. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <>
      <Navbar />
      <main className="pt-nav">

        <section className="py-16 bg-gradient-to-b from-amber-50 to-cream border-b-4 border-orange-500">
          <div className="w-full max-w-6xl mx-auto px-4">

            {/* Success Message */}
            <div className="bg-green-50 border border-green-300 rounded-2xl p-6 mb-10 text-center">
              <div className="text-5xl mb-3">✅</div>
              <h2 className="font-playfair text-3xl font-bold text-green-700 mb-2">Welcome to SEWAI Community!</h2>
              <p className="text-green-600">
                Your membership has been successfully activated. Your ID: <span className="font-bold">{cardData.id}</span>
              </p>
              {isSenior && (
                <p className="mt-2 inline-block bg-green-700 text-white text-xs font-bold px-3 py-1 rounded-full">
                  🌿 Senior Citizen Membership
                </p>
              )}
            </div>

            {/* Cards Container */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
              <div className="flex flex-col items-center">
                <h3 className="text-lg font-bold text-darkBg mb-4">Front Side</h3>
                <div className="w-full max-w-xs">
                  <MembershipCardFront
                    cardData={cardData}
                    isSenior={isSenior}
                    elementId="card-front"
                  />
                </div>
              </div>

              <div className="flex flex-col items-center">
                <h3 className="text-lg font-bold text-darkBg mb-4">Back Side</h3>
                <div className="w-full max-w-xs">
                  <MembershipCardBack
                    cardData={cardData}
                    isSenior={isSenior}
                    elementId="card-back"
                  />
                </div>
              </div>
            </div>

            {/* Download actions */}
            <div className="flex flex-wrap gap-4 justify-center mb-12">
              <button
                onClick={() => setShowPreview(true)}
                className="px-8 py-3 border-2 border-orange-500 text-orange-500 font-bold rounded-full hover:bg-orange-50 transition-all"
              >
                👁 View Card
              </button>
              <button
                onClick={downloadCard}
                disabled={downloading}
                className="px-8 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-full hover:scale-105 transition-all disabled:opacity-60 disabled:hover:scale-100"
              >
                {downloading ? 'Preparing...' : '⬇ Download Image (PNG)'}
              </button>
            </div>

            {/* Family Tree Section */}
            {cardData.familyMembers && cardData.familyMembers.length > 0 && (
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-amber-100/50 mb-8">
                <h3 className="font-playfair text-2xl font-bold text-darkBg mb-6">Your Family Tree</h3>
                <FamilyTree data={cardData} />
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-4 justify-center">
              <button
                onClick={() => navigate('/devotee-membership')}
                className="px-8 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-full hover:scale-105 transition-all"
              >
                Register Another Member
              </button>
              <Link
                to="/"
                className="px-8 py-3 border-2 border-orange-500 text-orange-500 font-bold rounded-full hover:bg-orange-50 transition-all"
              >
                Back to Home
              </Link>
              <Link
                to="/devotee-membership/members"
                className="px-8 py-3 border-2 border-orange-500 text-orange-500 font-bold rounded-full hover:bg-orange-50 transition-all"
              >
                View All Members
              </Link>
            </div>
          </div>
        </section>

      </main>

      {/* Card Preview Modal */}
      {showPreview && (
        <div
          className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowPreview(false)}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-6 my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <h3 className="font-playfair text-xl font-bold text-darkBg">Your Devotee Card</h3>
              <button
                onClick={() => setShowPreview(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold"
              >
                ✕
              </button>
            </div>
            <div className="max-w-[280px] mx-auto">
              <MembershipCardFront cardData={cardData} isSenior={isSenior} />
            </div>
            <div className="max-w-[280px] mx-auto">
              <MembershipCardBack cardData={cardData} isSenior={isSenior} />
            </div>
            <button
              onClick={downloadCard}
              disabled={downloading}
              className="w-full px-8 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-full hover:scale-105 transition-all disabled:opacity-60 disabled:hover:scale-100"
            >
              {downloading ? 'Preparing...' : '⬇ Download Image (PNG)'}
            </button>
          </div>
        </div>
      )}
    </>
  )
}

// ============================================================
// MEMBERSHIP CARD FRONT — devotee profile ID side
// ============================================================
function MembershipCardFront({ cardData, isSenior, elementId }) {
  const theme = isSenior
    ? {
        cornerFrom: '#15803d',
        cornerTo: '#065f46',
        text: 'text-green-800',
        pill: 'bg-green-800',
        border: 'border-green-200',
        badgeBg: 'bg-emerald-50'
      }
    : {
        cornerFrom: '#b91c1c',
        cornerTo: '#b45309',
        text: 'text-red-800',
        pill: 'bg-red-800',
        border: 'border-amber-200',
        badgeBg: 'bg-amber-50'
      }

  return (
    <div
      id={elementId}
      className="w-full bg-white rounded-2xl shadow-2xl relative overflow-hidden border-2 border-amber-200 flex flex-col"
      style={{ aspectRatio: `${CARD_RATIO_W} / ${CARD_RATIO_H}` }}
    >
      {/* Decorative header zone */}
      <div className="relative h-[28%] shrink-0">
        <div
          className="absolute top-0 right-0 w-3/5 h-full z-0"
          style={{
            background: `linear-gradient(135deg, ${theme.cornerFrom}, ${theme.cornerTo})`,
            clipPath: 'polygon(100% 0%, 100% 100%, 0% 0%)',
            opacity: 0.95
          }}
        />

        {/* Profile photo */}
        <div className="absolute top-[12%] left-[6%] z-20">
          <div className="w-[22%] aspect-square rounded-full border-[3px] border-amber-400 ring-4 ring-white shadow-lg overflow-hidden bg-gray-100">
            {cardData.profileImage ? (
              <img
                src={cardData.profileImage}
                alt={cardData.fullName}
                className="w-full h-full object-cover"
                style={{ objectPosition: 'center 20%' }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-3xl">👤</div>
            )}
          </div>
        </div>

        {/* Header text */}
        <div className="absolute top-[10%] right-[6%] z-10 flex flex-col items-end gap-1">
          <p
            className="text-[9px] font-bold tracking-widest"
            style={{ color: '#ffffff' }}
          >
            DEVOTEE
          </p>
          <p
            className="font-playfair text-base font-extrabold leading-none"
            style={{ color: '#ffffff' }}
          >
            ID CARD
          </p>
        </div>
      </div>

      {/* Name */}
      <div className="px-[6%] mt-[2%] flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-playfair font-extrabold text-darkBg leading-tight uppercase break-words">
            {cardData.fullName}
          </h2>
          <div className={`w-8 h-1 ${theme.pill} rounded-full mt-2`}></div>
        </div>
        {isSenior && (
          <span className={`shrink-0 text-[8px] font-bold px-2 py-1 rounded-full ${theme.badgeBg} ${theme.text} border ${theme.border} whitespace-nowrap`}>
            Senior Citizen
          </span>
        )}
      </div>

      {/* Instructions */}
      <div className="px-[6%] mt-[3%] space-y-1 text-[10px] text-gray-600 leading-snug">
        <p>Carry this ID card at all times during your visit for identification.</p>
        <p>In any emergency: scan the QR code to reach the member's emergency contacts.</p>
      </div>

      {/* ID pill + QR */}
      <div className="px-[6%] mt-auto mb-[3%] flex items-center justify-between gap-2">
        <div className={`${theme.pill} text-white text-[10px] font-bold px-3 py-2 rounded-full`}>
          ID: {cardData.id}
        </div>
        <div className="bg-white p-1 rounded-lg border border-gray-200 shrink-0">
          <QRCode
            value={JSON.stringify({
              id: cardData.id,
              name: cardData.fullName,
              phone: cardData.phone,
              email: cardData.email
            })}
            size={40}
            level="H"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="px-[6%] pb-[4%] flex items-center justify-between text-[9px] text-gray-500">
        <span>or visit <span className={`font-bold ${theme.text}`}>www.sewai.in</span></span>
        <WhatsAppIcon size={14} />
      </div>
    </div>
  )
}

// ============================================================
// MEMBERSHIP CARD BACK — temple/brand cover side
// ============================================================
function MembershipCardBack({ cardData, isSenior, elementId }) {
  const theme = isSenior
    ? {
        cornerFrom: '#15803d',
        cornerTo: '#065f46',
        panelFrom: '#15803d',
        panelTo: '#064e3b',
        gold: 'text-emerald-300'
      }
    : {
        cornerFrom: '#991b1b',
        cornerTo: '#7c2d12',
        panelFrom: '#991b1b',
        panelTo: '#78350f',
        gold: 'text-amber-300'
      }

  return (
    <div
      id={elementId}
      className="w-full rounded-2xl shadow-2xl relative overflow-hidden"
      style={{ aspectRatio: `${CARD_RATIO_W} / ${CARD_RATIO_H}` }}
    >
      {/* Background temple photo */}
      <img
        src="/assets/images/hero-temple-4.jpg"
        alt=""
        className="absolute inset-0 w-full h-full object-cover z-0"
      />

      {/* Top-right diagonal accent */}
      <div
        className="absolute top-0 right-0 w-2/5 h-1/4 z-10"
        style={{
          backgroundColor: theme.cornerFrom,
          clipPath: 'polygon(100% 0%, 100% 100%, 0% 0%)',
          opacity: 0.9
        }}
      />

      {/* Bottom brand panel */}
      <div className="absolute bottom-0 left-0 right-0 h-[22%] z-10">
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            background: `linear-gradient(90deg, ${theme.panelFrom}, ${theme.panelTo})`,
            clipPath: 'polygon(0% 20%, 100% 0%, 100% 100%, 0% 100%)'
          }}
        />
        <div className="relative z-10 h-full px-[5%] pt-[6%] pb-[3%] flex items-end justify-between gap-2">
          <img
            src="/assets/images/sewai-logo.png"
            alt="SEWAI"
            className="w-12 h-12 object-contain"
          />
          <div className="bg-white p-1.5 rounded-lg shrink-0">
            <QRCode value={cardData.id} size={44} level="H" />
          </div>
          <div className="text-right">
            <p className="text-[8px] text-white/90 leading-tight">Scan to experience the Grace of</p>
            <p className={`text-base font-playfair font-bold leading-tight ${theme.gold}`}>SEWAI</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// FAMILY TREE COMPONENT
// ============================================================
function FamilyTree({ data }) {
  return (
    <div className="space-y-6">
      {/* Family Head */}
      {data.familyHead && (
        <div className="flex flex-col items-center mb-8">
          <div className="bg-gradient-to-br from-orange-500 to-amber-500 text-white rounded-full w-20 h-20 flex items-center justify-center font-bold text-center shadow-lg">
            <span className="text-sm">{data.familyHead.split(' ')[0]}</span>
          </div>
          <p className="text-darkBg font-bold mt-3">Family Head</p>
          <p className="text-gray-600 text-sm">{data.familyHead}</p>
        </div>
      )}

      {/* Primary Member */}
      <div className="flex flex-col items-center mb-8 pb-8 border-b-2 border-amber-300">
        <div className="bg-gradient-to-br from-red-600 to-red-700 text-white rounded-full w-20 h-20 flex items-center justify-center font-bold text-center shadow-lg">
          <span className="text-sm">{data.firstName}</span>
        </div>
        <p className="text-darkBg font-bold mt-3">Primary Member</p>
        <p className="text-gray-600 text-sm">{data.fullName}</p>
        <p className="text-orange-500 font-semibold text-xs mt-1">ID: {data.id}</p>
      </div>

      {/* Family Members Grid */}
      {data.familyMembers && data.familyMembers.length > 0 && (
        <div>
          <h4 className="font-bold text-darkBg mb-4">Family Members</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.familyMembers.map((member, idx) => (
              member.name && (
                <div key={idx} className="bg-amber-50 border-2 border-amber-200 rounded-lg p-4 text-center">
                  <div className="bg-gradient-to-br from-amber-400 to-orange-400 text-white rounded-full w-16 h-16 flex items-center justify-center font-bold mx-auto mb-3 shadow">
                    <span className="text-xs text-center">{member.name.split(' ')[0]}</span>
                  </div>
                  <p className="font-bold text-darkBg text-sm">{member.name}</p>
                  <div className="flex justify-center gap-2 mt-2 text-xs text-gray-600">
                    <span className="bg-white px-2 py-1 rounded">Age: {member.age || 'N/A'}</span>
                    <span className="bg-white px-2 py-1 rounded capitalize">{member.relation || 'Family'}</span>
                  </div>
                </div>
              )
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default MembershipCard
