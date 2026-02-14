import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react'
import { 
  AlertCircle, 
  Plus, 
  Trash2, 
  Upload, 
  ChevronDown, 
  ChevronUp,
  CheckCircle 
} from 'lucide-react'
import type { TicketSeverity, EnvironmentDetails, Attachment } from '../../types'
import { getEnvironmentDetails } from '../../utils/environment'

interface TicketSubmissionFormProps {
  onSubmit?: (ticketData: {
    title: string
    description: string
    stepsToReproduce: string[]
    severity: TicketSeverity
    userEmail: string
    userFullName: string
    environmentDetails: EnvironmentDetails
    attachments: Attachment[]
  }) => void
  onCancel?: () => void
  isSubmitting?: boolean
}

const SEVERITY_OPTIONS: { value: TicketSeverity; label: string; description: string }[] = [
  { value: 'blocking', label: 'Blocking', description: 'System completely unusable' },
  { value: 'major', label: 'Major', description: 'Major feature broken' },
  { value: 'minor', label: 'Minor', description: 'Minor issue or cosmetic' },
  { value: 'suggestion', label: 'Suggestion', description: 'Feature request or improvement' },
]

export function TicketSubmissionForm({ 
  onSubmit, 
  onCancel, 
  isSubmitting = false 
}: TicketSubmissionFormProps) {
  // Form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [stepsToReproduce, setStepsToReproduce] = useState<string[]>([''])
  const [severity, setSeverity] = useState<TicketSeverity>('minor')
  const [userFullName, setUserFullName] = useState('')
  const [userEmail, setUserEmail] = useState('')
  const [environmentDetails, setEnvironmentDetails] = useState<EnvironmentDetails | null>(null)
  const [showEnvironment, setShowEnvironment] = useState(false)
  const [attachments, setAttachments] = useState<Attachment[]>([])
  
  // Validation state
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  
  // Submission state
  const [isSubmitted, setIsSubmitted] = useState(false)

  // Auto-detect environment on mount
  const [initialEnvironment] = useState(() => getEnvironmentDetails())
  useEffect(() => {
    setEnvironmentDetails(initialEnvironment)
  }, [initialEnvironment])

  // Email validation
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  // Validate form
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!title.trim()) {
      newErrors.title = 'Title is required'
    }

    if (!description.trim()) {
      newErrors.description = 'Description is required'
    }

    if (!userEmail.trim()) {
      newErrors.email = 'Email is required'
    } else if (!validateEmail(userEmail)) {
      newErrors.email = 'Please enter a valid email address'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Handle input change
  const handleChange = (
    setter: React.Dispatch<React.SetStateAction<string>>,
    field: string
  ) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setter(e.target.value)
    // Clear error on change
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  // Handle blur for validation
  const handleBlur = (field: string) => () => {
    setTouched(prev => ({ ...prev, [field]: true }))
    
    // Validate on blur
    if (field === 'email' && userEmail && !validateEmail(userEmail)) {
      setErrors(prev => ({ ...prev, email: 'Please enter a valid email address' }))
    }
  }

  // Add step to reproduce
  const addStep = () => {
    setStepsToReproduce([...stepsToReproduce, ''])
  }

  // Remove step
  const removeStep = (index: number) => {
    if (stepsToReproduce.length > 1) {
      setStepsToReproduce(stepsToReproduce.filter((_, i) => i !== index))
    }
  }

  // Update step
  const updateStep = (index: number, value: string) => {
    const newSteps = [...stepsToReproduce]
    newSteps[index] = value
    setStepsToReproduce(newSteps)
  }

  // Handle file upload (simplified - would integrate with actual upload)
  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    const newAttachments: Attachment[] = Array.from(files).map((file, index) => ({
      id: `temp-${Date.now()}-${index}`,
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      url: URL.createObjectURL(file),
    }))

    setAttachments([...attachments, ...newAttachments])
  }

  // Remove attachment
  const removeAttachment = (id: string) => {
    setAttachments(attachments.filter(a => a.id !== id))
  }

  // Handle submit
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    
    // Mark all fields as touched
    setTouched({ title: true, description: true, email: true })
    
    if (!validate()) {
      return
    }

    // Filter out empty steps
    const filteredSteps = stepsToReproduce.filter(s => s.trim())

    // Call onSubmit callback
    if (onSubmit) {
      onSubmit({
        title: title.trim(),
        description: description.trim(),
        stepsToReproduce: filteredSteps,
        severity,
        userEmail: userEmail.trim(),
        userFullName: userFullName.trim(),
        environmentDetails: environmentDetails || {
          browser: 'Unknown',
          browserVersion: 'Unknown',
          os: 'Unknown',
          osVersion: 'Unknown',
          deviceType: 'Desktop',
          screenResolution: 'Unknown',
          windowSize: 'Unknown',
        },
        attachments,
      })
    }

    setIsSubmitted(true)
  }

  // Show success state
  if (isSubmitted) {
    return (
      <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-8 text-center">
        <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-emerald-900 dark:text-emerald-100 mb-2">
          Bug Report Submitted!
        </h2>
        <p className="text-emerald-700 dark:text-emerald-300 mb-4">
          Thank you for your report. We'll review it shortly.
        </p>
        <button
          type="button"
          onClick={() => {
            setIsSubmitted(false)
            setTitle('')
            setDescription('')
            setStepsToReproduce([''])
            setSeverity('minor')
            setUserFullName('')
            setUserEmail('')
            setAttachments([])
            setErrors({})
            setTouched({})
          }}
          className="text-emerald-600 hover:text-emerald-700 font-medium"
        >
          Submit another report
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={handleChange(setTitle, 'title')}
          onBlur={handleBlur('title')}
          placeholder="Brief description of the issue"
          className={`w-full px-4 py-2 rounded-lg border ${
            errors.title && touched.title
              ? 'border-red-500 focus:ring-red-500'
              : 'border-slate-300 dark:border-slate-600 focus:ring-blue-500'
          } bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-2`}
        />
        {errors.title && touched.title && (
          <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.title}
          </p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          id="description"
          value={description}
          onChange={handleChange(setDescription, 'description')}
          onBlur={handleBlur('description')}
          placeholder="Detailed description of the issue"
          rows={5}
          className={`w-full px-4 py-2 rounded-lg border ${
            errors.description && touched.description
              ? 'border-red-500 focus:ring-red-500'
              : 'border-slate-300 dark:border-slate-600 focus:ring-blue-500'
          } bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-2 resize-none`}
        />
        {errors.description && touched.description && (
          <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.description}
          </p>
        )}
      </div>

      {/* Steps to Reproduce */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Steps to Reproduce
        </label>
        <div className="space-y-2">
          {stepsToReproduce.map((step, index) => (
            <div key={index} className="flex gap-2">
              <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-slate-100 dark:bg-slate-700 rounded text-sm font-medium text-slate-600 dark:text-slate-300">
                {index + 1}
              </span>
              <input
                type="text"
                value={step}
                onChange={(e) => updateStep(index, e.target.value)}
                placeholder={`Step ${index + 1}`}
                className="flex-1 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {stepsToReproduce.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeStep(index)}
                  className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addStep}
          className="mt-2 flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
        >
          <Plus className="w-4 h-4" />
          Add Step
        </button>
      </div>

      {/* Severity */}
      <div>
        <label htmlFor="severity" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Severity
        </label>
        <select
          id="severity"
          value={severity}
          onChange={(e) => setSeverity(e.target.value as TicketSeverity)}
          className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {SEVERITY_OPTIONS.map(option => (
            <option key={option.value} value={option.value}>
              {option.label} - {option.description}
            </option>
          ))}
        </select>
      </div>

      {/* Environment Details (Collapsible) */}
      <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
        <button
          type="button"
          onClick={() => setShowEnvironment(!showEnvironment)}
          className="w-full px-4 py-3 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <span className="font-medium text-slate-700 dark:text-slate-300">
            Environment Details
          </span>
          {showEnvironment ? (
            <ChevronUp className="w-5 h-5 text-slate-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-500" />
          )}
        </button>
        
        {showEnvironment && environmentDetails && (
          <div className="p-4 bg-white dark:bg-slate-900 grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Browser:</span>
              <span className="ml-2 text-slate-900 dark:text-slate-200">
                {environmentDetails.browser} {environmentDetails.browserVersion}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">OS:</span>
              <span className="ml-2 text-slate-900 dark:text-slate-200">
                {environmentDetails.os} {environmentDetails.osVersion}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Device:</span>
              <span className="ml-2 text-slate-900 dark:text-slate-200">
                {environmentDetails.deviceType}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Screen:</span>
              <span className="ml-2 text-slate-900 dark:text-slate-200">
                {environmentDetails.screenResolution}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Window:</span>
              <span className="ml-2 text-slate-900 dark:text-slate-200">
                {environmentDetails.windowSize}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Attachments */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Attachments
        </label>
        <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
          <input
            type="file"
            id="attachments"
            multiple
            accept="image/*,video/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          <label htmlFor="attachments" className="cursor-pointer">
            <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Drag and drop or click to upload
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Images and videos up to 10MB
            </p>
          </label>
        </div>
        
        {/* Attachment list */}
        {attachments.length > 0 && (
          <ul className="mt-2 space-y-2">
            {attachments.map(attachment => (
              <li 
                key={attachment.id}
                className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded"
              >
                <span className="text-sm text-slate-700 dark:text-slate-300 truncate">
                  {attachment.fileName}
                </span>
                <button
                  type="button"
                  onClick={() => removeAttachment(attachment.id)}
                  className="text-slate-400 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* User Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="userFullName" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Your Name
          </label>
          <input
            type="text"
            id="userFullName"
            value={userFullName}
            onChange={handleChange(setUserFullName, 'userFullName')}
            placeholder="John Doe"
            className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label htmlFor="userEmail" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            id="userEmail"
            value={userEmail}
            onChange={handleChange(setUserEmail, 'email')}
            onBlur={handleBlur('email')}
            placeholder="you@example.com"
            className={`w-full px-4 py-2 rounded-lg border ${
              errors.email && touched.email
                ? 'border-red-500 focus:ring-red-500'
                : 'border-slate-300 dark:border-slate-600 focus:ring-blue-500'
            } bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-2`}
          />
          {errors.email && touched.email && (
            <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              {errors.email}
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4 pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Bug Report'}
        </button>
        
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
