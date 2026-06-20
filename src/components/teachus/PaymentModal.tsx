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

// Icons
import {
  CreditCard,
  Shield,
  Check,
  X,
  Loader2,
  ArrowRight,
  Sparkles,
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

const currencies: Record<string, { symbol: string; rate: number; name: string }> = {
  USD: { symbol: '$', rate: 0.012, name: 'US Dollar' },
  EUR: { symbol: '€', rate: 0.011, name: 'Euro' },
  GBP: { symbol: '£', rate: 0.0095, name: 'British Pound' },
  AED: { symbol: 'AED', rate: 0.044, name: 'UAE Dirham' },
  INR: { symbol: '₹', rate: 1, name: 'Indian Rupee' },
  SAR: { symbol: 'SAR', rate: 0.045, name: 'Saudi Riyal' },
}

const PLATFORM_FEE_RATE = 0.05 // 5% platform fee
const TAX_RATE = 0.18 // 18% GST

export function PaymentModal({ course, open, onClose, onSuccess }: PaymentModalProps) {
  const { currentUser } = useAppStore()
  const [step, setStep] = useState<PaymentStep>('summary')
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'paypal'>('stripe')
  const [selectedCurrency, setSelectedCurrency] = useState<string>('INR')
  const [couponCode, setCouponCode] = useState('')
  const [couponApplied, setCouponApplied] = useState(false)
  const [couponError, setCouponError] = useState('')

  const resetState = () => {
    setStep('summary')
    setPaymentMethod('stripe')
    setCouponCode('')
    setCouponApplied(false)
    setCouponError('')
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

  const formatAmount = (amount: number) => {
    const curr = currencies[selectedCurrency]
    return `${curr.symbol}${amount.toFixed(2)}`
  }

  const handleApplyCoupon = () => {
    if (couponCode.toUpperCase() === 'TEACHUS10') {
      setCouponApplied(true)
      setCouponError('')
    } else {
      setCouponError('Invalid coupon code')
      setCouponApplied(false)
    }
  }

  const handleProceedToPayment = () => {
    setStep('method')
  }

  const handleProcessPayment = async () => {
    setStep('processing')

    try {
      // Step 1: Create payment record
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
          transactionId: `TXN_${Date.now()}`,
          metadata: JSON.stringify({
            originalPrice,
            discount,
            platformFee,
            tax,
            couponCode: couponApplied ? 'TEACHUS10' : null,
          }),
        }),
      })

      if (!paymentRes.ok) throw new Error('Payment failed')

      // Step 2: Enroll student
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
        // If already enrolled, still consider success
        if (!enrollData.enrollment && enrollData.error !== 'Already enrolled in this course') {
          throw new Error('Enrollment failed')
        }
      }

      // Simulate processing delay
      await new Promise((r) => setTimeout(r, 1500))
      setStep('success')
    } catch (error) {
      console.error('Payment error:', error)
      setStep('error')
    }
  }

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

            {/* Price Breakdown */}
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
                <span className="text-muted-foreground">Tax (GST 18%)</span>
                <span>{formatAmount(tax)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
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
          <div className="space-y-5">
            <div>
              <h3 className="font-semibold text-lg mb-1">Payment Method</h3>
              <p className="text-sm text-muted-foreground">
                Choose your preferred payment method
              </p>
            </div>

            <RadioGroup
              value={paymentMethod}
              onValueChange={(val) => setPaymentMethod(val as 'stripe' | 'paypal')}
              className="space-y-3"
            >
              {/* Stripe */}
              <Label
                htmlFor="stripe"
                className={`flex items-center gap-4 p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                  paymentMethod === 'stripe'
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30'
                    : 'border-border hover:border-emerald-200'
                }`}
              >
                <RadioGroupItem value="stripe" id="stripe" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-14 bg-gradient-to-r from-violet-600 to-violet-500 rounded flex items-center justify-center text-white text-xs font-bold">
                      Stripe
                    </div>
                    <span className="font-medium text-sm">Credit / Debit Card</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Visa, Mastercard, Amex supported
                  </p>
                </div>
                <Shield className="h-5 w-5 text-emerald-500" />
              </Label>

              {/* PayPal */}
              <Label
                htmlFor="paypal"
                className={`flex items-center gap-4 p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                  paymentMethod === 'paypal'
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30'
                    : 'border-border hover:border-emerald-200'
                }`}
              >
                <RadioGroupItem value="paypal" id="paypal" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-14 bg-gradient-to-r from-blue-600 to-cyan-500 rounded flex items-center justify-center text-white text-xs font-bold">
                      PayPal
                    </div>
                    <span className="font-medium text-sm">PayPal</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Pay with your PayPal account
                  </p>
                </div>
                <Shield className="h-5 w-5 text-emerald-500" />
              </Label>
            </RadioGroup>

            {/* Payment Summary */}
            <Card className="bg-muted/50">
              <CardContent className="p-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Total</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    {formatAmount(total)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {course.title}
                </p>
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setStep('summary')}
              >
                Back
              </Button>
              <Button
                className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                onClick={handleProcessPayment}
              >
                <CreditCard className="h-4 w-4 mr-2" />
                Pay {formatAmount(total)}
              </Button>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Shield className="h-3.5 w-3.5" />
              <span>Secured by 256-bit SSL encryption</span>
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
                Please wait while we process your payment securely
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
          <div className="py-12 text-center space-y-4">
            <div className="relative mx-auto h-20 w-20">
              <div className="h-20 w-20 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                <Check className="h-10 w-10 text-emerald-600" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-emerald-700 dark:text-emerald-400">
                Enrollment Successful!
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                You have been enrolled in &ldquo;{course.title}&rdquo;
              </p>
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
                Something went wrong. Please try again.
              </p>
            </div>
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
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-emerald-600" />
            {step === 'summary' && 'Order Summary'}
            {step === 'method' && 'Payment Method'}
            {step === 'processing' && 'Processing'}
            {step === 'success' && 'Success!'}
            {step === 'error' && 'Payment Error'}
          </DialogTitle>
        </DialogHeader>
        {renderStepContent()}
      </DialogContent>
    </Dialog>
  )
}
