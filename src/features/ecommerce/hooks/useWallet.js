import { useState, useEffect, useCallback } from 'react'
import { walletService } from '../services/walletService'
import { useAuthContext } from '../../../shared/contexts/AuthContext'

export const useWallet = () => {
  const [wallet, setWallet] = useState(null)
  const [conversions, setConversions] = useState([])
  const [retraits, setRetraits] = useState([])
  const [bonus, setBonus] = useState([])
  const [rate, setRate] = useState(1)
  const [minUsd, setMinUsd] = useState(50)
  const [commissions, setCommissions] = useState([])
  const [currency, setCurrency] = useState('XOF')
  const [xofToUsd, setXofToUsd] = useState(0.00165)
  const [stats, setStats] = useState({
    has_unlock_product: false,
    total_converti_usd: 0,
    total_retire_points: 0,
    solde_points_usd: 0,
    points_retrait_debloque: false,
    date_deblocage_points: null,
    total_commissions_usd: 0,
    commissions_retirees: 0,
    solde_commissions_usd: 0,
    total_retirable_now: 0,
    total_retire: 0,
    nb_conversions: 0,
    nb_retraits: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [converting, setConverting] = useState(false)
  const [withdrawing, setWithdrawing] = useState(false)
  const [convertError, setConvertError] = useState(null)
  const [withdrawError, setWithdrawError] = useState(null)
  const [convertSuccess, setConvertSuccess] = useState(false)
  const [withdrawSuccess, setWithdrawSuccess] = useState(false)

  const { user } = useAuthContext()

  const loadWallet = useCallback(async () => {
    if (!user) return
    console.log('[useWallet] user.id →', user.id)
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await walletService.getWalletSummary(user.id)
      if (error) throw error
      setWallet(data.wallet)
      setConversions(data.conversions || [])
      setRetraits(data.retraits || [])
      setBonus(data.bonus || [])
      setRate(data.rate)
      setMinUsd(data.minUsd)
      setStats(data.stats)
      setCommissions(data.commissions || [])
      setCurrency(data.currency || 'XOF')
      setXofToUsd(data.xofToUsd || 0.00165)
    } catch (err) {
      console.error('Erreur chargement wallet:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  const convertPoints = async (pointsAmount) => {
    if (!user) return { success: false, error: 'Non authentifié' }
    setConverting(true)
    setConvertError(null)
    setConvertSuccess(false)
    try {
      const { data, error } = await walletService.convertPointsToUsd(user.id, pointsAmount)
      if (error) throw error
      setConvertSuccess(true)
      await loadWallet()
      return { success: true, transaction: data }
    } catch (err) {
      const msg = err.message || 'Erreur lors de la conversion'
      setConvertError(msg)
      return { success: false, error: msg }
    } finally {
      setConverting(false)
    }
  }

  const requestWithdrawal = async (amountUsd, retrait_source = 'commission', paymentInfo = {}) => {
    if (!user) return { success: false, error: 'Non authentifié' }
    setWithdrawing(true)
    setWithdrawError(null)
    setWithdrawSuccess(false)
    try {
      const { data, error } = await walletService.requestWithdrawal(user.id, amountUsd, retrait_source, paymentInfo)
      if (error) throw error
      setWithdrawSuccess(true)
      await loadWallet()
      return { success: true, transaction: data }
    } catch (err) {
      const msg = err.message || 'Erreur lors du retrait'
      setWithdrawError(msg)
      return { success: false, error: msg }
    } finally {
      setWithdrawing(false)
    }
  }

  useEffect(() => {
    loadWallet()
  }, [loadWallet])

  return {
    wallet,
    conversions,
    commissions,
    retraits,
    bonus,
    rate,
    minUsd,
    currency,
    xofToUsd,
    stats,
    loading,
    error,
    converting,
    withdrawing,
    convertError,
    withdrawError,
    convertSuccess,
    withdrawSuccess,
    loadWallet,
    convertPoints,
    requestWithdrawal,
  }
}