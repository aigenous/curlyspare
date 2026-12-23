<script setup lang="ts">
import braces from '../assets/icons/linia/imgIkonaBraces.svg'
import bracesCard from '../assets/icons/linia/imgIkonaBraces1.svg'
import calc from '../assets/icons/linia/imgIkonaCalc.svg'
import calcCard from '../assets/icons/linia/imgIkonaCalc1.svg'
import calendar from '../assets/icons/linia/imgIkonaCalendar.svg'
import ccheck from '../assets/icons/linia/imgIkonaCcheck.svg'
import ccheckActive from '../assets/icons/linia/imgIkonaCcheck1.svg'
import ccheckCard from '../assets/icons/linia/imgIkonaCcheck2.svg'
import chevR from '../assets/icons/linia/imgIkonaChevR.svg'
import chevRMuted from '../assets/icons/linia/imgIkonaChevR1.svg'
import clock from '../assets/icons/linia/imgIkonaClock.svg'
import code from '../assets/icons/linia/imgIkonaCode.svg'
import codeAccent from '../assets/icons/linia/imgIkonaCode1.svg'
import copy from '../assets/icons/linia/imgIkonaCopy.svg'
import copyRow from '../assets/icons/linia/imgIkonaCopy1.svg'
import close from '../assets/icons/linia/imgIkonaCx.svg'
import download from '../assets/icons/linia/imgIkonaDownload.svg'
import ext from '../assets/icons/linia/imgIkonaExt.svg'
import gift from '../assets/icons/linia/imgIkonaGift.svg'
import hash from '../assets/icons/linia/imgIkonaHash.svg'
import hashCard from '../assets/icons/linia/imgIkonaHash1.svg'
import home from '../assets/icons/linia/imgIkonaHome.svg'
import info from '../assets/icons/linia/imgIkonaInfo.svg'
import lock from '../assets/icons/linia/imgIkonaLock.svg'
import moon from '../assets/icons/linia/imgIkonaMoon.svg'
import refresh from '../assets/icons/linia/imgIkonaRefresh.svg'
import search from '../assets/icons/linia/imgIkonaSearch.svg'
import searchLg from '../assets/icons/linia/imgIkonaSearch1.svg'
import shield from '../assets/icons/linia/imgIkonaShield.svg'
import shieldAccent from '../assets/icons/linia/imgIkonaShield1.svg'
import shuffle from '../assets/icons/linia/imgIkonaShuffle.svg'
import shuffleCard from '../assets/icons/linia/imgIkonaShuffle1.svg'
import sparkle from '../assets/icons/linia/imgIkonaSparkle.svg'
import star from '../assets/icons/linia/imgIkonaStar.svg'
import starFilled from '../assets/icons/linia/imgIkonaStar1.svg'
import swap from '../assets/icons/linia/imgIkonaSwap.svg'
import swapCard from '../assets/icons/linia/imgIkonaSwap1.svg'

const icons = {
  braces,
  bracesCard,
  calc,
  calcCard,
  calendar,
  ccheck,
  ccheckActive,
  ccheckCard,
  chevR,
  chevRMuted,
  clock,
  code,
  codeAccent,
  copy,
  copyRow,
  close,
  download,
  ext,
  gift,
  hash,
  hashCard,
  home,
  info,
  lock,
  moon,
  refresh,
  search,
  searchLg,
  shield,
  shieldAccent,
  shuffle,
  shuffleCard,
  sparkle,
  star,
  starFilled,
  swap,
  swapCard,
} as const

export type LiniaIconName = keyof typeof icons

const props = defineProps<{
  name: LiniaIconName
}>()
</script>

<template>
  <img
    class="linia-icon"
    :src="icons[props.name]"
    alt=""
    aria-hidden="true"
  >
</template>
