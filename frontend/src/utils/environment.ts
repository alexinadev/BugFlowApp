import type { EnvironmentDetails } from '../types'

/**
 * Detects the current browser information
 */
function getBrowserInfo(): { browser: string; browserVersion: string } {
  if (typeof window === 'undefined') {
    return { browser: 'Unknown', browserVersion: 'Unknown' }
  }

  const ua = navigator.userAgent
  let browser = 'Unknown'
  let browserVersion = 'Unknown'

  // Chrome
  if (ua.includes('Chrome')) {
    browser = 'Chrome'
    const match = ua.match(/Chrome\/(\d+)/)
    browserVersion = match ? match[1] : 'Unknown'
  }
  // Firefox
  else if (ua.includes('Firefox')) {
    browser = 'Firefox'
    const match = ua.match(/Firefox\/(\d+)/)
    browserVersion = match ? match[1] : 'Unknown'
  }
  // Safari
  else if (ua.includes('Safari') && !ua.includes('Chrome')) {
    browser = 'Safari'
    const match = ua.match(/Version\/(\d+)/)
    browserVersion = match ? match[1] : 'Unknown'
  }
  // Edge
  else if (ua.includes('Edg')) {
    browser = 'Edge'
    const match = ua.match(/Edg\/(\d+)/)
    browserVersion = match ? match[1] : 'Unknown'
  }

  return { browser, browserVersion }
}

/**
 * Detects the operating system
 */
function getOSInfo(): { os: string; osVersion: string } {
  if (typeof window === 'undefined') {
    return { os: 'Unknown', osVersion: 'Unknown' }
  }

  const ua = navigator.userAgent
  let os = 'Unknown'
  let osVersion = 'Unknown'

  // Windows
  if (ua.includes('Windows')) {
    os = 'Windows'
    const match = ua.match(/Windows NT (\d+\.\d+)/)
    if (match) {
      const versionMap: Record<string, string> = {
        '10.0': '10/11',
        '6.3': '8.1',
        '6.2': '8',
        '6.1': '7',
      }
      osVersion = versionMap[match[1]] || match[1]
    }
  }
  // macOS
  else if (ua.includes('Mac OS')) {
    os = 'Mac OS'
    const match = ua.match(/Mac OS X (\d+[._]\d+)/)
    osVersion = match ? match[1].replace(/_/g, '.') : 'Unknown'
  }
  // iOS
  else if (ua.includes('iPhone') || ua.includes('iPad')) {
    os = 'iOS'
    const match = ua.match(/OS (\d+[._]\d+)/)
    osVersion = match ? match[1].replace(/_/g, '.') : 'Unknown'
  }
  // Android
  else if (ua.includes('Android')) {
    os = 'Android'
    const match = ua.match(/Android (\d+)/)
    osVersion = match ? match[1] : 'Unknown'
  }
  // Linux
  else if (ua.includes('Linux')) {
    os = 'Linux'
    osVersion = 'Unknown'
  }

  return { os, osVersion }
}

/**
 * Detects the device type
 */
function getDeviceType(): 'Mobile' | 'Desktop' | 'Tablet' {
  if (typeof window === 'undefined') {
    return 'Desktop'
  }

  const ua = navigator.userAgent

  if (/iPad|iPod/.test(ua) || (navigator.maxTouchPoints && navigator.maxTouchPoints > 2)) {
    return 'Tablet'
  }

  if (/Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
    return 'Mobile'
  }

  return 'Desktop'
}

/**
 * Gets the screen resolution
 */
function getScreenResolution(): string {
  if (typeof window === 'undefined') {
    return 'Unknown'
  }
  return `${window.screen.width}x${window.screen.height}`
}

/**
 * Gets the window size
 */
function getWindowSize(): string {
  if (typeof window === 'undefined') {
    return 'Unknown'
  }
  return `${window.innerWidth}x${window.innerHeight}`
}

/**
 * Collects all environment details
 */
export function getEnvironmentDetails(): EnvironmentDetails {
  const { browser, browserVersion } = getBrowserInfo()
  const { os, osVersion } = getOSInfo()
  const deviceType = getDeviceType()
  const screenResolution = getScreenResolution()
  const windowSize = getWindowSize()

  return {
    browser,
    browserVersion,
    os,
    osVersion,
    deviceType,
    screenResolution,
    windowSize,
  }
}
