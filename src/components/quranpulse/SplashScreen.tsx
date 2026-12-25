'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { Poppins } from 'next/font/google'

const poppins = Poppins({
  weight: ['400', '700', '900'],
  subsets: ['latin'],
})

interface SplashScreenProps {
  isVisible: boolean
}

export function SplashScreen({ isVisible }: SplashScreenProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden"
          style={{ background: 'linear-gradient(to bottom right, #000000, #0a192f)' }}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: 'blur(10px)' }}
          transition={{ duration: 0.8 }}
        >
          {/* 🌌 Background Atmosphere */}
          <div className="absolute inset-0">
            <div className="absolute inset-0 opacity-[0.05] bg-[linear-gradient(to_right,#0891b2_1px,transparent_1px),linear-gradient(to_bottom,#0891b2_1px,transparent_1px)] bg-[size:40px_40px]"></div>
            <div className="absolute inset-0 opacity-20 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-110 contrast-125 mix-blend-multiply"></div>
          </div>

          {/* 🧬 Animated Orbits (Premium Liquid Feel) */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {[300, 450, 600].map((size, i) => (
              <motion.div
                key={size}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{
                  scale: [0.5, 1, 1.2],
                  opacity: [0, 0.4 - i * 0.1, 0],
                  rotate: [0, 180, 360],
                }}
                transition={{
                  duration: 4 + i,
                  ease: 'easeInOut',
                  repeat: Infinity,
                  delay: i * 0.4,
                }}
                style={{
                  width: size,
                  height: size,
                  borderColor: 'rgba(8, 145, 178, 0.15)',
                }}
                className="absolute border rounded-full"
              />
            ))}
          </div>

          {/* 🕌 Central Logo Container */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0, rotateY: 90 }}
            animate={{ scale: 1, opacity: 1, rotateY: 0 }}
            exit={{ scale: 1.5, opacity: 0, filter: 'blur(20px)' }}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center"
          >
            {/* Logo Image with Liquid Glow */}
            <motion.div
              animate={{
                y: [0, -15, 0],
                scale: [1, 1.05, 1],
              }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="w-40 h-40 mb-8 relative flex items-center justify-center"
            >
              <motion.div
                animate={{
                  scale: [1, 1.4, 1],
                  opacity: [0.3, 0.6, 0.3],
                }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-0 bg-cyan-500/20 blur-[40px] rounded-full"
              />
              <Image
                src="/icons/logo-primary.png"
                alt="Quran Pulse Logo"
                width={160}
                height={160}
                className="w-full h-full object-contain scale-150 relative z-10 drop-shadow-[0_10px_30px_rgba(8,145,178,0.4)]"
                priority
              />
            </motion.div>

            {/* Main Brand with Elegant Reveal */}
            <div className="text-center">
              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 1 }}
                className={`text-4xl font-[900] text-white tracking-tight ${poppins.className}`}
              >
                QURAN{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-500">
                  PULSE
                </span>
              </motion.h1>

              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 1, duration: 1, ease: 'circOut' }}
                className="h-1.5 w-48 bg-gradient-to-r from-transparent via-teal-500 to-transparent mx-auto mt-4 rounded-full"
              />
            </div>
          </motion.div>

          {/* ⚡ HYPER-PULSE (Heartbeat EKG) */}
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 w-[400px] h-32 opacity-100">
            <svg viewBox="0 0 400 100" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="pulse-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="transparent" />
                  <stop offset="30%" stopColor="#06b6d4" />
                  <stop offset="50%" stopColor="#2dd4bf" />
                  <stop offset="70%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Background Faint Track */}
              <path
                d="M 0,50 L 100,50 L 115,20 L 130,80 L 145,10 L 165,95 L 180,40 L 195,60 L 210,50 L 400,50"
                fill="none"
                stroke="rgba(6,182,212,0.15)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Glowing Moving Pulse */}
              <motion.path
                d="M 0,50 L 100,50 L 115,20 L 130,80 L 145,10 L 165,95 L 180,40 L 195,60 L 210,50 L 400,50"
                fill="none"
                stroke="url(#pulse-gradient)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#glow)"
                initial={{ strokeDasharray: '0 1000', strokeDashoffset: 0, opacity: 0 }}
                animate={{
                  strokeDasharray: ['0 1000', '250 1000', '0 1000'],
                  strokeDashoffset: [200, -600],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{
                  duration: 2.5,
                  ease: 'circInOut',
                  repeat: Infinity,
                  repeatDelay: 0.2,
                }}
              />

              {/* Core Laser Center (Pure White) */}
              <motion.path
                d="M 0,50 L 100,50 L 115,20 L 130,80 L 145,10 L 165,95 L 180,40 L 195,60 L 210,50 L 400,50"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ strokeDasharray: '0 1000', strokeDashoffset: 0, opacity: 0 }}
                animate={{
                  strokeDasharray: ['0 1000', '80 1000', '0 1000'],
                  strokeDashoffset: [200, -600],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{
                  duration: 2.5,
                  ease: 'circInOut',
                  repeat: Infinity,
                  repeatDelay: 0.2,
                }}
              />
            </svg>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
