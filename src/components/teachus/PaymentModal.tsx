'use client'

import { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'

// shadcn/ui components
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Icons
import {
  CreditCard,
  Shield,
  Check,
  X,
  Loader2,
  ArrowRight,
  Sparkles,
  Smartphone,
  Building2,
  Wallet,
  QrCode,
  Clock,
  Receipt,
} from 'lucide-react'

interface PaymentCourse {
  id: string
  title: string
  price: number
  currency: string
  isFree: boolean
}

interface PaymentModalProps {
  course: PaymentCourse | null
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

type PaymentStep = 'summary' | 'method' | 'processing' | 'success' | 'error'
type RazorpayMethod = 'upi' | 'card' | 'netbanking' | 'wallet' | 'emi'
type UpiSubMethod = 'gpay' | 'phonepe' | 'paytm' | 'upi_id' | 'qr'
type WalletProvider = 'phonepe' | 'paytm' | 'amazonpay' | 'freecharge' | 'mobikwik'

const currencies: Record<string, { symbol: string; rate: number; name: string }> = {
  USD: { symbol: '$', rate: 0.012, name: 'US Dollar' },
  EUR: { symbol: '€', rate: 0.011, name: 'Euro' },
  GBP: { symbol: '£', rate: 0.0095, name: 'British Pound' },
  AED: { symbol: 'AED', rate: 0.044, name: 'UAE Dirham' },
  INR: { symbol: '₹', rate: 1, name: 'Indian Rupee' },
  SAR: { symbol: 'SAR', rate: 0.045, name: 'Saudi Riyal' },
}

const PLATFORM_FEE_RATE = 0.05
const TAX_RATE = 0.18

const INDIAN_BANKS = [
  { id: 'sbi', name: 'State Bank of India', short: 'SBI' },
  { id: 'hdfc', name: 'HDFC Bank', short: 'HDFC' },
  { id: 'icici', name: 'ICICI Bank', short: 'ICICI' },
  { id: 'axis', name: 'Axis Bank', short: 'Axis' },
  { id: 'kotak', name: 'Kotak Mahindra Bank', short: 'Kotak' },
  { id: 'pnb', name: 'Punjab National Bank', short: 'PNB' },
  { id: 'bob', name: 'Bank of Baroda', short: 'BOB' },
  { id: 'canara', name: 'Canara Bank', short: 'Canara' },
  { id: 'iob', name: 'Indian Overseas Bank', short: 'IOB' },
  { id: 'uboi', name: 'Union Bank of India', short: 'UBI' },
]

const WALLET_PROVIDERS: { id: WalletProvider; name: string; color: string }[] = [
  { id: 'phonepe', name: 'PhonePe', color: 'bg-purple-500' },
  { id: 'paytm', name: 'Paytm', color: 'bg-sky-500' },
  { id: 'amazonpay', name: 'Amazon Pay', color: 'bg-amber-500' },
  { id: 'freecharge', name: 'Freecharge', color: 'bg-orange-500' },
  { id: 'mobikwik', name: 'MobiKwik', color: 'bg-rose-500' },
]

const UPI_APPS: { id: UpiSubMethod; name: string; color: string }[] = [
  { id: 'gpay', name: 'Google Pay', color: 'bg-blue-500' },
  { id: 'phonepe', name: 'PhonePe', color: 'bg-purple-500' },
  { id: 'paytm', name: 'Paytm', color: 'bg-sky-500' },
]

export function PaymentModal({ course, open, onClose, onSuccess }: PaymentModalProps) {
  const { currentUser } = useAppStore()
  const [step, setStep] = useState<PaymentStep>('summary')
  const [paymentMethod, setPaymentMethod] = useState<RazorpayMethod>('upi')
  const [selectedCurrency, setSelectedCurrency] = useState<string>('INR')
  const [couponCode, setCouponCode] = useState('')
  const [couponApplied, setCouponApplied] = useState(false)
  const [couponError, setCouponError] = useState('')
  const [razorpayOrderId, setRazorpayOrderId] = useState('')

  // UPI state
  const [upiSubMethod, setUpiSubMethod] = useState<UpiSubMethod>('gpay')
  const [upiId, setUpiId] = useState('')

  // Card state
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [cardName, setCardName] = useState('')

  // Net Banking state
  const [selectedBank, setSelectedBank] = useState('')

  // Wallet state
  const [selectedWallet, setSelectedWallet] = useState<WalletProvider>('phonepe')

  // EMI state
  const [emiMonths, setEmiMonths] = useState(3)

  const resetState = () => {
    setStep('summary')
    setPaymentMethod('upi')
    setCouponCode('')
    setCouponApplied(false)
    setCouponError('')
    setRazorpayOrderId('')
    setUpiSubMethod('gpay')
    setUpiId('')
    setCardNumber('')
    setCardExpiry('')
    setCardCvv('')
    setCardName('')
    setSelectedBank('')
    setSelectedWallet('phonepe')
    setEmiMonths(3)
  }

  const handleClose = () => {
    resetState()
    onClose()
  }

  if (!course || course.isFree) return null

  // Calculate pricing
  const baseCurrency = course.currency || 'INR'
  const convRate = currencies[selectedCurrency]?.rate || 1
  const baseRate = currencies[baseCurrency]?.rate || 1

  const originalPrice = (course.price * convRate) / baseRate
  const discount = couponApplied ? originalPrice * 0.1 : 0
  const discountedPrice = originalPrice - discount
  const platformFee = discountedPrice * PLATFORM_FEE_RATE
  const subtotal = discountedPrice + platformFee
  const tax = subtotal * TAX_RATE
  const total = subtotal + tax
  const showEmi = total > 3000

  const formatAmount = (amount: number) => {
    const curr = currencies[selectedCurrency]
    return `${curr.symbol}${amount.toFixed(2)}`
  }

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\D/g, '').slice(0, 16)
    const parts = []
    for (let i = 0; i < v.length; i += 4) {
      parts.push(v.slice(i, i + 4))
    }
    return parts.join(' ')
  }

  const formatExpiry = (value: string) => {
    const v = value.replace(/\D/g, '').slice(0, 4)
    if (v.length >= 2) return v.slice(0, 2) + '/' + v.slice(2)
    return v
  }

  const getCardType = (num: string) => {
    const d = num.replace(/\D/g, '')
    if (d.startsWith('4')) return 'Visa'
    if (d.startsWith('5') || d.startsWith('2')) return 'Mastercard'
    if (d.startsWith('3')) return 'Amex'
    if (d.startsWith('6')) return 'RuPay'
    return ''
  }

  const handleApplyCoupon = () => {
    if (couponCode.toUpperCase() === 'TEACHUS10') {
      setCouponApplied(true)
      setCouponError('')
    } else {
      setCouponError('Invalid coupon code. Try TEACHUS10')
      setCouponApplied(false)
    }
  }

  const handleProceedToPayment = () => {
    setStep('method')
  }

  const handleProcessPayment = async () => {
    setStep('processing')

    try {
      // Step 1: Create Razorpay order
      const razorpayRes = await fetch('/api/payments/razorpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: total,
          currency: selectedCurrency,
          courseId: course.id,
          studentId: currentUser?.id,
        }),
      })
      const razorpayData = await razorpayRes.json()
      if (!razorpayRes.ok) throw new Error('Razorpay order creation failed')
      setRazorpayOrderId(razorpayData.orderId)

      // Step 2: Create payment record
      const paymentRes = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: currentUser?.id,
          courseId: course.id,
          amount: total,
          currency: selectedCurrency,
          paymentMethod,
          status: 'completed',
          transactionId: `pay_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          metadata: JSON.stringify({
            razorpayOrderId: razorpayData.orderId,
            originalPrice,
            discount,
            platformFee,
            tax,
            couponCode: couponApplied ? 'TEACHUS10' : null,
            paymentMethod,
            upiId: paymentMethod === 'upi' ? upiId : undefined,
            bank: paymentMethod === 'netbanking' ? selectedBank : undefined,
            wallet: paymentMethod === 'wallet' ? selectedWallet : undefined,
            emiMonths: paymentMethod === 'emi' ? emiMonths : undefined,
          }),
        }),
      })

      if (!paymentRes.ok) throw new Error('Payment failed')

      // Step 3: Enroll student
      const enrollRes = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: currentUser?.id,
          courseId: course.id,
        }),
      })

      if (!enrollRes.ok) {
        const enrollData = await enrollRes.json()
        if (!enrollData.enrollment && enrollData.error !== 'Already enrolled in this course') {
          throw new Error('Enrollment failed')
        }
      }

      await new Promise((r) => setTimeout(r, 2000))
      setStep('success')
    } catch (error) {
      console.error('Payment error:', error)
      setStep('error')
    }
  }

  const canPay = () => {
    switch (paymentMethod) {
      case 'upi':
        return upiSubMethod !== 'upi_id' || upiId.includes('@')
      case 'card':
        return cardNumber.replace(/\D/g, '').length >= 15 && cardExpiry.length === 5 && cardCvv.length >= 3 && cardName.trim().length > 0
      case 'netbanking':
        return !!selectedBank
      case 'wallet':
        return !!selectedWallet
      case 'emi':
        return cardNumber.replace(/\D/g, '').length >= 15 && cardExpiry.length === 5 && cardCvv.length >= 3 && cardName.trim().length > 0
      default:
        return false
    }
  }

  const getPayButtonLabel = () => {
    switch (paymentMethod) {
      case 'upi': return `Pay ${formatAmount(total)} via UPI`
      case 'card': return `Pay ${formatAmount(total)}`
      case 'netbanking': return `Pay ${formatAmount(total)} via Net Banking`
      case 'wallet': return `Pay ${formatAmount(total)} via Wallet`
      case 'emi': return `Pay ₹${(total / emiMonths).toFixed(0)}/mo for ${emiMonths} months`
      default: return `Pay ${formatAmount(total)}`
    }
  }

  const renderUpiTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {UPI_APPS.map(app => (
          <button
            key={app.id}
            onClick={() => setUpiSubMethod(app.id)}
            className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all ${
              upiSubMethod === app.id
                ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30'
                : 'border-border hover:border-emerald-200'
            }`}
          >
            <div className={`h-8 w-8 rounded-full ${app.color} flex items-center justify-center text-white text-xs font-bold`}>
              {app.name[0]}
            </div>
            <span className="text-xs font-medium">{app.name}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setUpiSubMethod('upi_id')}
          className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all ${
            upiSubMethod === 'upi_id'
              ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30'
              : 'border-border hover:border-emerald-200'
          }`}
        >
          <Smartphone className="h-4 w-4 text-emerald-600" />
          <span className="text-xs font-medium">Enter UPI ID</span>
        </button>
        <button
          onClick={() => setUpiSubMethod('qr')}
          className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all ${
            upiSubMethod === 'qr'
              ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30'
              : 'border-border hover:border-emerald-200'
          }`}
        >
          <QrCode className="h-4 w-4 text-emerald-600" />
          <span className="text-xs font-medium">Scan QR Code</span>
        </button>
      </div>

      {upiSubMethod === 'upi_id' && (
        <div className="space-y-2">
          <Label className="text-sm">UPI ID</Label>
          <Input
            placeholder="yourname@upi"
            value={upiId}
            onChange={e => setUpiId(e.target.value)}
            className="font-mono"
          />
          <p className="text-xs text-muted-foreground">Enter your UPI ID (e.g., name@paytm, name@okicici)</p>
        </div>
      )}

      {upiSubMethod === 'qr' && (
        <div className="flex flex-col items-center py-4">
          <div className="h-40 w-40 border-2 border-dashed border-emerald-300 rounded-xl flex items-center justify-center bg-emerald-50/50 dark:bg-emerald-950/20">
            <div className="text-center">
              <QrCode className="h-16 w-16 text-emerald-600 mx-auto mb-2" />
              <p className="text-xs text-muted-foreground">QR Code will appear here</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">Scan with any UPI app to pay</p>
        </div>
      )}
    </div>
  )

  const renderCardTab = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="text-sm">Card Number</Label>
        <div className="relative">
          <Input
            placeholder="1234 5678 9012 3456"
            value={cardNumber}
            onChange={e => setCardNumber(formatCardNumber(e.target.value))}
            className="font-mono pr-16"
            maxLength={19}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
            {cardNumber && getCardType(cardNumber) && (
              <Badge variant="secondary" className="text-xs h-5">
                {getCardType(cardNumber)}
              </Badge>
            )}
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <Label className="text-sm">Cardholder Name</Label>
        <Input
          placeholder="As on card"
          value={cardName}
          onChange={e => setCardName(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label className="text-sm">Expiry</Label>
          <Input
            placeholder="MM/YY"
            value={cardExpiry}
            onChange={e => setCardExpiry(formatExpiry(e.target.value))}
            maxLength={5}
            className="font-mono"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-sm">CVV</Label>
          <Input
            type="password"
            placeholder="•••"
            value={cardCvv}
            onChange={e => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
            maxLength={4}
            className="font-mono"
          />
        </div>
      </div>
      <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
        <Shield className="h-4 w-4 text-emerald-600 shrink-0" />
        <p className="text-xs text-muted-foreground">Your card details are encrypted and secure. We never store your CVV.</p>
      </div>
    </div>
  )

  const renderNetBankingTab = () => (
    <div className="space-y-4">
      <div>
        <Label className="text-sm font-medium mb-2 block">Popular Banks</Label>
        <div className="grid grid-cols-2 gap-3">
          {INDIAN_BANKS.slice(0, 6).map(bank => (
            <button
              key={bank.id}
              onClick={() => setSelectedBank(bank.id)}
              className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all ${
                selectedBank === bank.id
                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30'
                  : 'border-border hover:border-emerald-200'
              }`}
            >
              <Building2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span className="text-xs font-medium">{bank.short}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <Label className="text-sm">Other Banks</Label>
        <select
          value={selectedBank}
          onChange={e => setSelectedBank(e.target.value)}
          className="w-full h-9 rounded-md border border-input bg-transparent px-3 text-sm"
        >
          <option value="">Select a bank</option>
          {INDIAN_BANKS.map(bank => (
            <option key={bank.id} value={bank.id}>{bank.name}</option>
          ))}
        </select>
      </div>
    </div>
  )

  const renderWalletTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {WALLET_PROVIDERS.map(wallet => (
          <button
            key={wallet.id}
            onClick={() => setSelectedWallet(wallet.id)}
            className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
              selectedWallet === wallet.id
                ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30'
                : 'border-border hover:border-emerald-200'
            }`}
          >
            <div className={`h-8 w-8 rounded-full ${wallet.color} flex items-center justify-center text-white text-xs font-bold`}>
              {wallet.name[0]}
            </div>
            <span className="text-sm font-medium">{wallet.name}</span>
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">You will be redirected to your wallet app to complete payment.</p>
    </div>
  )

  const renderEmiTab = () => (
    <div className="space-y-4">
      <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg">
        <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
          EMI available for amounts above ₹3,000. Interest rates may apply.
        </p>
      </div>
      {renderCardTab()}
      <div className="space-y-2">
        <Label className="text-sm">Select EMI Plan</Label>
        <RadioGroup value={emiMonths.toString()} onValueChange={v => setEmiMonths(parseInt(v))} className="space-y-2">
          {[
            { months: 3, rate: 0, label: '3 months' },
            { months: 6, rate: 12, label: '6 months' },
            { months: 9, rate: 14, label: '9 months' },
            { months: 12, rate: 15, label: '12 months' },
          ].map(plan => {
            const emiAmount = total * (1 + plan.rate / 100) / plan.months
            return (
              <Label
                key={plan.months}
                className={`flex items-center justify-between p-3 rounded-lg border-2 cursor-pointer transition-all ${
                  emiMonths === plan.months
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30'
                    : 'border-border hover:border-emerald-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <RadioGroupItem value={plan.months.toString()} />
                  <div>
                    <p className="text-sm font-medium">{plan.label}</p>
                    <p className="text-xs text-muted-foreground">
                      {plan.rate === 0 ? 'No interest' : `${plan.rate}% interest p.a.`}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">₹{emiAmount.toFixed(0)}/mo</p>
                  <p className="text-xs text-muted-foreground">Total: ₹{(emiAmount * plan.months).toFixed(0)}</p>
                </div>
              </Label>
            )
          })}
        </RadioGroup>
      </div>
    </div>
  )

  const renderStepContent = () => {
    switch (step) {
      case 'summary':
        return (
          <div className="space-y-5">
            {/* Order Summary */}
            <div>
              <h3 className="font-semibold text-lg mb-3">Order Summary</h3>
              <Card className="border-emerald-200 dark:border-emerald-800">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
                      <CreditCard className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{course.title}</p>
                      <p className="text-xs text-muted-foreground">Course enrollment</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-sm">{formatAmount(originalPrice)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Currency Selector */}
            <div>
              <Label className="text-sm font-medium">Display Currency</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {Object.entries(currencies).map(([code, info]) => (
                  <button
                    key={code}
                    onClick={() => setSelectedCurrency(code)}
                    className={`p-2 rounded-lg border text-xs font-medium transition-colors ${
                      selectedCurrency === code
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-700'
                        : 'border-border hover:border-emerald-200'
                    }`}
                  >
                    {info.symbol} {code}
                  </button>
                ))}
              </div>
            </div>

            {/* Coupon Code */}
            <div>
              <Label className="text-sm font-medium">Have a coupon code?</Label>
              <div className="flex gap-2 mt-1.5">
                <Input
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={(e) => {
                    setCouponCode(e.target.value)
                    setCouponError('')
                  }}
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  onClick={handleApplyCoupon}
                  disabled={!couponCode}
                  className="border-emerald-300 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                >
                  Apply
                </Button>
              </div>
              {couponApplied && (
                <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                  <Check className="h-3 w-3" />
                  Coupon TEACHUS10 applied! 10% discount
                </p>
              )}
              {couponError && (
                <p className="text-xs text-red-500 mt-1">{couponError}</p>
              )}
            </div>

            <Separator />

            {/* Price Breakdown with GST */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Course Price</span>
                <span>{formatAmount(originalPrice)}</span>
              </div>
              {couponApplied && (
                <div className="flex justify-between text-sm text-emerald-600">
                  <span className="flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    Discount (10%)
                  </span>
                  <span>-{formatAmount(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Platform Fee (5%)</span>
                <span>{formatAmount(platformFee)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  GST (18%)
                  <span className="text-xs ml-1">(CGST {formatAmount(tax / 2)} + SGST {formatAmount(tax / 2)})</span>
                </span>
                <span>{formatAmount(tax)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold text-base">
                <span>Total</span>
                <span className="text-emerald-700 dark:text-emerald-400">
                  {formatAmount(total)}
                </span>
              </div>
            </div>

            <Button
              className="w-full bg-emerald-600 hover:bg-emerald-700"
              size="lg"
              onClick={handleProceedToPayment}
            >
              Continue to Payment
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        )

      case 'method':
        return (
          <div className="space-y-4">
            {/* Razorpay-style header */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-lg">Choose Payment Method</h3>
                <p className="text-xs text-muted-foreground">Powered by Razorpay</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-emerald-700 dark:text-emerald-400">{formatAmount(total)}</p>
                <p className="text-xs text-muted-foreground truncate max-w-[120px]">{course.title}</p>
              </div>
            </div>

            <Tabs value={paymentMethod} onValueChange={v => setPaymentMethod(v as RazorpayMethod)}>
              <TabsList className="w-full h-auto flex flex-wrap gap-1 bg-muted/50 p-1">
                <TabsTrigger value="upi" className="flex-1 min-w-[60px] text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
                  <Smartphone className="h-3 w-3 mr-1" />UPI
                </TabsTrigger>
                <TabsTrigger value="card" className="flex-1 min-w-[60px] text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
                  <CreditCard className="h-3 w-3 mr-1" />Card
                </TabsTrigger>
                <TabsTrigger value="netbanking" className="flex-1 min-w-[60px] text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
                  <Building2 className="h-3 w-3 mr-1" />Bank
                </TabsTrigger>
                <TabsTrigger value="wallet" className="flex-1 min-w-[60px] text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
                  <Wallet className="h-3 w-3 mr-1" />Wallet
                </TabsTrigger>
                {showEmi && (
                  <TabsTrigger value="emi" className="flex-1 min-w-[60px] text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
                    <Clock className="h-3 w-3 mr-1" />EMI
                  </TabsTrigger>
                )}
              </TabsList>

              <TabsContent value="upi" className="mt-4">{renderUpiTab()}</TabsContent>
              <TabsContent value="card" className="mt-4">{renderCardTab()}</TabsContent>
              <TabsContent value="netbanking" className="mt-4">{renderNetBankingTab()}</TabsContent>
              <TabsContent value="wallet" className="mt-4">{renderWalletTab()}</TabsContent>
              {showEmi && <TabsContent value="emi" className="mt-4">{renderEmiTab()}</TabsContent>}
            </Tabs>

            <Separator />

            <Button
              className="w-full bg-emerald-600 hover:bg-emerald-700 h-11"
              onClick={handleProcessPayment}
              disabled={!canPay()}
            >
              {getPayButtonLabel()}
            </Button>

            <div className="flex items-center justify-center gap-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Shield className="h-3 w-3" />
                <span>256-bit SSL</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Receipt className="h-3 w-3" />
                <span>GST Invoice</span>
              </div>
              <span>•</span>
              <span>Razorpay Secure</span>
            </div>
          </div>
        )

      case 'processing':
        return (
          <div className="py-12 text-center space-y-4">
            <div className="relative mx-auto h-20 w-20">
              <div className="absolute inset-0 rounded-full border-4 border-emerald-200 dark:border-emerald-800" />
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-emerald-600 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <CreditCard className="h-8 w-8 text-emerald-600" />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold">Processing Payment...</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {paymentMethod === 'upi' && 'Waiting for UPI confirmation...'}
                {paymentMethod === 'card' && 'Verifying card details...'}
                {paymentMethod === 'netbanking' && 'Connecting to bank...'}
                {paymentMethod === 'wallet' && 'Processing wallet payment...'}
                {paymentMethod === 'emi' && 'Verifying EMI details...'}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Shield className="h-3.5 w-3.5" />
              <span>Do not close this window</span>
            </div>
          </div>
        )

      case 'success':
        return (
          <div className="py-10 text-center space-y-4">
            <div className="relative mx-auto h-20 w-20">
              <div className="h-20 w-20 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                <Check className="h-10 w-10 text-emerald-600" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-emerald-700 dark:text-emerald-400">
                Payment Successful!
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                You have been enrolled in &ldquo;{course.title}&rdquo;
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-left space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Transaction ID</span>
                <span className="font-mono font-medium">pay_{Date.now().toString(36)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Razorpay Order ID</span>
                <span className="font-mono font-medium">{razorpayOrderId || `order_${Date.now()}`}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Amount Paid</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">{formatAmount(total)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Payment Method</span>
                <span className="capitalize">{paymentMethod === 'netbanking' ? 'Net Banking' : paymentMethod.toUpperCase()}</span>
              </div>
            </div>
            <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-0">
              <Check className="h-3 w-3 mr-1" />
              Payment Confirmed
            </Badge>
            <div className="flex gap-3 max-w-xs mx-auto">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleClose}
              >
                Close
              </Button>
              <Button
                className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                onClick={() => {
                  handleClose()
                  onSuccess()
                }}
              >
                Go to Course
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )

      case 'error':
        return (
          <div className="py-12 text-center space-y-4">
            <div className="h-20 w-20 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto">
              <X className="h-10 w-10 text-red-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-red-600">Payment Failed</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Something went wrong. Your money has not been deducted.
              </p>
            </div>
            {razorpayOrderId && (
              <p className="text-xs text-muted-foreground font-mono">Order: {razorpayOrderId}</p>
            )}
            <div className="flex gap-3 max-w-xs mx-auto">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleClose}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                onClick={() => setStep('method')}
              >
                <Loader2 className="h-4 w-4 mr-2" />
                Try Again
              </Button>
            </div>
          </div>
        )
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                <CreditCard className="h-3 w-3 text-white" />
              </div>
              {step === 'summary' && 'Order Summary'}
              {step === 'method' && 'Razorpay Checkout'}
              {step === 'processing' && 'Processing'}
              {step === 'success' && 'Success!'}
              {step === 'error' && 'Payment Error'}
            </div>
            {step === 'method' && (
              <Badge variant="secondary" className="text-[10px] ml-auto">Razorpay</Badge>
            )}
          </DialogTitle>
        </DialogHeader>
        {renderStepContent()}
      </DialogContent>
    </Dialog>
  )
}
