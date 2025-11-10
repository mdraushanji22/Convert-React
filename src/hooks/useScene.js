import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CustomEase } from 'gsap/CustomEase'
import Lenis from 'lenis'

// Register GSAP plugins
if (typeof window !== 'undefined' && gsap) {
  gsap.registerPlugin(ScrollTrigger, CustomEase)
}

// Sound manager (ported)
class SoundManager {
  constructor() {
    this.sounds = {}
    this.isEnabled = false
    this.init()
  }
  init() {
    this.loadSound('hover', 'https://assets.codepen.io/7558/click-reverb-001.mp3', 0.15)
    this.loadSound('click', 'https://assets.codepen.io/7558/shutter-fx-001.mp3', 0.3)
    this.loadSound('textChange', 'https://assets.codepen.io/7558/whoosh-fx-001.mp3', 0.3)
  }
  loadSound(name, url, vol = 0.3) {
    const audio = new Audio(url)
    audio.preload = 'auto'
    audio.volume = vol
    this.sounds[name] = audio
  }
  enableAudio() {
    if (!this.isEnabled) this.isEnabled = true
  }
  play(name, delay = 0) {
    if (!this.isEnabled || !this.sounds[name]) return
    const a = this.sounds[name]
    const playNow = () => {
      try { a.currentTime = 0; a.play() } catch {}
    }
    if (delay > 0) setTimeout(playNow, delay); else playNow()
  }
}

function splitWordsForFeatured(container) {
  const h3 = container.querySelector('h3')
  if (!h3) return { words: [] }
  // Split into words while preserving spaces
  const text = h3.textContent
  h3.innerHTML = ''
  const words = []
  text.split(/(\s+)/).forEach((token) => {
    if (token.trim() === '') {
      // Preserve spaces
      const spaceNode = document.createTextNode(token)
      h3.appendChild(spaceNode)
      return
    }
    const wordSpan = document.createElement('span')
    wordSpan.className = 'split-word'
    wordSpan.textContent = token
    const wrapper = document.createElement('div')
    wrapper.className = 'word-mask'
    wrapper.style.display = 'inline-block'
    wrapper.style.overflow = 'hidden'
    wrapper.appendChild(wordSpan)
    h3.appendChild(wrapper)
    words.push(wordSpan)
  })
  return { words }
}

export function useScene() {
  useEffect(() => {
    if (typeof window === 'undefined') return

    CustomEase.create('customEase', 'M0,0 C0.86,0 0.07,1 1,1')

    const soundManager = new SoundManager()
    const DISABLE_SCROLL = true

    // Loading + wait for fonts
    let lenis
    const initLenis = () => {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        smoothTouch: false,
        touchMultiplier: 2,
      })
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add((time) => lenis.raf(time * 1000))
      gsap.ticker.lagSmoothing(0)
    }

    const initPage = () => {
      const loadingOverlay = document.getElementById('loading-overlay')
      const loadingCounter = document.getElementById('loading-counter')
      let counter = 0
      const counterInterval = setInterval(() => {
        counter += Math.random() * 3 + 1
        if (counter >= 100) {
          counter = 100
          clearInterval(counterInterval)
          setTimeout(() => {
            gsap.to(loadingOverlay.querySelector('.loading-counter'), { opacity: 0, y: -20, duration: 0.6, ease: 'power2.inOut' })
            gsap.to(loadingOverlay.childNodes[0], { opacity: 0, y: -20, duration: 0.6, ease: 'power2.inOut', onComplete: () => {
              gsap.to(loadingOverlay, { y: '-100%', duration: 1.2, ease: 'power3.inOut', delay: 0.3, onComplete: () => {
                loadingOverlay.style.display = 'none'
                animateColumns()
              } })
            } })
          }, 200)
        }
        loadingCounter.textContent = `[${counter.toFixed(0).padStart(2, '0')}]`
      }, 30)

      const duration = 0.64
      const debugInfo = document.getElementById('debug-info')
      const fixedContainer = document.getElementById('fixed-container')
      const fixedSectionElement = document.querySelector('.fixed-section')
      const header = document.querySelector('.header')
      const content = document.querySelector('.content')
      const footer = document.getElementById('footer')
      const leftColumn = document.getElementById('left-column')
      const rightColumn = document.getElementById('right-column')
      const featured = document.getElementById('featured')
      const backgrounds = document.querySelectorAll('.background-image')
      const artists = document.querySelectorAll('.artist')
      const categories = document.querySelectorAll('.category')
      const featuredContents = document.querySelectorAll('.featured-content')
      const progressFill = document.getElementById('progress-fill')
      const currentSectionDisplay = document.getElementById('current-section')
      const splitTexts = {}

      function animateColumns() {
        const artistItems = document.querySelectorAll('.artist')
        const categoryItems = document.querySelectorAll('.category')
        artistItems.forEach((item, index) => { setTimeout(() => item.classList.add('loaded'), index * 60) })
        categoryItems.forEach((item, index) => { setTimeout(() => item.classList.add('loaded'), index * 60 + 200) })
      }

      function updateProgressNumbers(currentSection) {
        currentSectionDisplay.textContent = (currentSection + 1).toString().padStart(2, '0')
      }

      const fixedSectionTop = fixedSectionElement.offsetTop
      const fixedSectionHeight = fixedSectionElement.offsetHeight
      let currentSection = 0
      let isAnimating = false
      let isSnapping = false
      let lastProgress = 0
      let scrollDirection = 0
      const sectionPositions = []
      for (let i = 0; i < 10; i++) {
        sectionPositions.push(fixedSectionTop + (fixedSectionHeight * i) / 10)
      }

      function changeSection(newSection) {
        if (newSection === currentSection || isAnimating) return
        isAnimating = true
        const isScrollingDown = newSection > currentSection
        const previousSection = currentSection
        currentSection = newSection

        updateProgressNumbers(currentSection)
        const sectionProgress = currentSection / 9
        progressFill.style.width = `${sectionProgress * 100}%`

        debugInfo.textContent = `Changing to Section: ${newSection} (${isScrollingDown ? 'Down' : 'Up'})`

        featuredContents.forEach((content, i) => {
          if (i !== newSection && i !== previousSection) {
            content.classList.remove('active')
            gsap.set(content, { visibility: 'hidden', opacity: 0 })
          }
        })

        if (previousSection !== null) {
          const prevWords = splitTexts[`featured-${previousSection}`]?.words
          if (prevWords && prevWords.length) {
            gsap.to(prevWords, {
              yPercent: isScrollingDown ? -100 : 100,
              opacity: 0,
              duration: duration * 0.6,
              stagger: isScrollingDown ? 0.03 : -0.03,
              ease: 'customEase',
              onComplete: () => {
                featuredContents[previousSection].classList.remove('active')
                gsap.set(featuredContents[previousSection], { visibility: 'hidden' })
              }
            })
          }
        }

        const newWords = splitTexts[`featured-${newSection}`]?.words
        if (newWords && newWords.length) {
          soundManager.play('textChange', 250)
          featuredContents[newSection].classList.add('active')
          gsap.set(featuredContents[newSection], { visibility: 'visible', opacity: 1 })
          gsap.set(newWords, { yPercent: isScrollingDown ? 100 : -100, opacity: 0 })
          gsap.to(newWords, { yPercent: 0, opacity: 1, duration: duration, stagger: isScrollingDown ? 0.05 : -0.05, ease: 'customEase' })
        }

        const parallaxAmount = 5
        backgrounds.forEach((bg, i) => {
          bg.classList.remove('previous', 'active')
          if (i === newSection) {
            if (isScrollingDown) {
              gsap.set(bg, { opacity: 1, y: 0, clipPath: 'inset(100% 0 0 0)' })
              gsap.to(bg, { clipPath: 'inset(0% 0 0 0)', duration: duration, ease: 'customEase' })
            } else {
              gsap.set(bg, { opacity: 1, y: 0, clipPath: 'inset(0 0 100% 0)' })
              gsap.to(bg, { clipPath: 'inset(0 0 0% 0)', duration: duration, ease: 'customEase' })
            }
            bg.classList.add('active')
          } else if (i === previousSection) {
            bg.classList.add('previous')
            gsap.to(bg, { y: isScrollingDown ? `${parallaxAmount}%` : `-${parallaxAmount}%`, duration: duration, ease: 'customEase' })
            gsap.to(bg, { opacity: 0, delay: duration * 0.5, duration: duration * 0.5, ease: 'customEase', onComplete: () => {
              bg.classList.remove('previous')
              gsap.set(bg, { y: 0 })
              isAnimating = false
            } })
          } else {
            gsap.to(bg, { opacity: 0, duration: duration * 0.3, ease: 'customEase' })
          }
        })

        artists.forEach((el, i) => {
          if (i === newSection) {
            el.classList.add('active')
            gsap.to(el, { opacity: 1, duration: 0.3, ease: 'power2.out' })
          } else {
            el.classList.remove('active')
            gsap.to(el, { opacity: 0.3, duration: 0.3, ease: 'power2.out' })
          }
        })
        categories.forEach((el, i) => {
          if (i === newSection) {
            el.classList.add('active')
            gsap.to(el, { opacity: 1, duration: 0.3, ease: 'power2.out' })
          } else {
            el.classList.remove('active')
            gsap.to(el, { opacity: 0.3, duration: 0.3, ease: 'power2.out' })
          }
        })
      }

      const navigateToSection = (index) => {
        if (index == null) return
        soundManager.enableAudio(); soundManager.play('click')
        // If scroll is disabled, just switch content without scrolling
        if (DISABLE_SCROLL) {
          changeSection(index)
          return
        }
        isSnapping = true
        changeSection(index)
        const targetPosition = sectionPositions[index]
        lenis.scrollTo(targetPosition, {
          duration: 0.8,
          easing: (t) => 1 - Math.pow(1 - t, 3),
          lock: true,
          onComplete: () => { isSnapping = false }
        })
      }

      // Click / hover handlers
      document.querySelectorAll('.artist').forEach((el, idx) => {
        el.addEventListener('click', (e) => { e.preventDefault(); navigateToSection(idx) })
        el.addEventListener('mouseenter', () => { soundManager.enableAudio(); soundManager.play('hover') })
      })
      document.querySelectorAll('.category').forEach((el, idx) => {
        el.addEventListener('click', (e) => { e.preventDefault(); navigateToSection(idx) })
        el.addEventListener('mouseenter', () => { soundManager.enableAudio(); soundManager.play('hover') })
      })
      document.addEventListener('click', () => soundManager.enableAudio(), { once: true })

      // Featured words split
      const featuredContentsArr = Array.from(featuredContents)
      featuredContentsArr.forEach((content, index) => {
        const split = splitWordsForFeatured(content)
        splitTexts[`featured-${index}`] = split
        split.words.forEach((word) => {
          if (index !== 0) {
            gsap.set(word, { yPercent: 100, opacity: 0 })
          } else {
            gsap.set(word, { yPercent: 0, opacity: 1 })
          }
        })
      })

      gsap.set(fixedContainer, { height: '100vh' })

      if (!DISABLE_SCROLL) {
        ScrollTrigger.create({
          trigger: '.fixed-section', start: 'top top', end: 'bottom bottom', pin: '.fixed-container', pinSpacing: true,
          onUpdate: (self) => {
            if (isSnapping) return
            const progress = self.progress
            const progressDelta = progress - lastProgress
            if (Math.abs(progressDelta) > 0.001) {
              scrollDirection = progressDelta > 0 ? 1 : -1
            }
            const targetSection = Math.min(9, Math.floor(progress * 10))
            if (targetSection !== currentSection && !isAnimating) {
              const nextSection = currentSection + (targetSection > currentSection ? 1 : -1)
              snapToSection(nextSection)
            }
            lastProgress = progress
            const sectionProgress = currentSection / 9
            progressFill.style.width = `${sectionProgress * 100}%`
            debugInfo.textContent = `Section: ${currentSection}, Target: ${targetSection}, Progress: ${progress.toFixed(3)}, Direction: ${scrollDirection}`
          }
        })
      }

      function snapToSection(targetSection) {
        if (targetSection < 0 || targetSection > 9 || targetSection === currentSection || isAnimating) return
        isSnapping = true
        changeSection(targetSection)
        const targetPosition = sectionPositions[targetSection]
        lenis.scrollTo(targetPosition, { duration: 0.6, easing: (t) => 1 - Math.pow(1 - t, 3), lock: true, onComplete: () => { isSnapping = false } })
      }

      if (!DISABLE_SCROLL) {
        ScrollTrigger.create({
          trigger: '.end-section', start: 'top center', end: 'bottom bottom',
          onUpdate: (self) => {
            if (self.progress > 0.1) {
              const newHeight = Math.max(0, 100 - ((self.progress - 0.1) / 0.9) * 100)
              gsap.to(fixedContainer, { height: `${newHeight}vh`, duration: 0.1, ease: 'power1.out' })
              const moveY = (-(self.progress - 0.1) / 0.9) * 200
              gsap.to(header, { y: moveY * 1.5, duration: 0.1, ease: 'power1.out' })
              gsap.to(content, { y: `calc(${moveY}px + (-50%))`, duration: 0.1, ease: 'power1.out' })
              gsap.to(footer, { y: moveY * 0.5, duration: 0.1, ease: 'power1.out' })
            } else {
              gsap.to(fixedContainer, { height: '100vh', duration: 0.1, ease: 'power1.out' })
              gsap.to(header, { y: 0, duration: 0.1, ease: 'power1.out' })
              gsap.to(content, { y: '-50%', duration: 0.1, ease: 'power1.out' })
              gsap.to(footer, { y: 0, duration: 0.1, ease: 'power1.out' })
            }
            debugInfo.textContent = `End Section - Height: ${fixedContainer.style.height}, Progress: ${self.progress.toFixed(2)}`
          }
        })
      }

      document.addEventListener('keydown', (e) => {
        if (e.key.toLowerCase() === 'h') {
          debugInfo.style.display = debugInfo.style.display === 'none' ? 'block' : 'none'
        }
      })

      updateProgressNumbers(0)
      debugInfo.textContent = 'Current Section: 0 (Initial)'

      return () => {
        // cleanup
        ScrollTrigger.getAll().forEach((st) => st.kill())
        gsap.ticker.remove((time) => lenis?.raf(time * 1000))
        lenis?.destroy()
      }
    }

    const start = () => {
      const afterFonts = () => { if (!DISABLE_SCROLL) initLenis(); initPage() }
      if (document.fonts && document.fonts.ready) {
        setTimeout(() => { document.fonts.ready.then(afterFonts) }, 500)
      } else {
        setTimeout(afterFonts, 500)
      }
    }

    start()
  }, [])
}
