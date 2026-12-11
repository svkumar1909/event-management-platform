
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  Ticket,
  Trash2,
  Save,
  Users,
  CalendarDays,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../services/api'

const emptyTicket = {
  name: '',
  description: '',
  price: 0,
  quantity: 50,
}

const inputClass =
  'w-full bg-white text-slate-900 placeholder:text-slate-400 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500'

const smallInputClass =
  'w-full bg-white text-slate-900 placeholder:text-slate-400 border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500'

const toDateTimeLocal = (value) => {
  if (!value) return ''

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  )

  return localDate.toISOString().slice(0, 16)
}

const toISOStringOrUndefined = (value) => {
  if (!value) return undefined

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

export default function TicketCategories() {
  const { eventId } = useParams()

  const [eventName, setEventName] = useState('')
  const [maximumCapacity, setMaximumCapacity] = useState(100)
  const [registrationStart, setRegistrationStart] = useState('')
  const [registrationEnd, setRegistrationEnd] = useState('')

  const [tickets, setTickets] = useState([])
  const [newTicket, setNewTicket] = useState(emptyTicket)

  const [loading, setLoading] = useState(true)
  const [savingSettings, setSavingSettings] = useState(false)
  const [addingTicket, setAddingTicket] = useState(false)
  const [savingTicketId, setSavingTicketId] = useState(null)
  const [deletingTicketId, setDeletingTicketId] = useState(null)

  const totalTickets = useMemo(
    () =>
      tickets.reduce(
        (total, ticket) => total + Number(ticket.quantity || 0),
        0
      ),
    [tickets]
  )

  const totalSold = useMemo(
    () =>
      tickets.reduce(
        (total, ticket) => total + Number(ticket.sold || 0),
        0
      ),
    [tickets]
  )

  const remainingCapacity = Math.max(
    0,
    Number(maximumCapacity || 0) - totalTickets
  )

  const loadData = useCallback(async () => {
    if (!eventId) return

    setLoading(true)

    try {
      const [eventResponse, ticketResponse] = await Promise.all([
        api.get(`/events/${eventId}`),
        api.get(`/ticket-categories/${eventId}`),
      ])

      const event = eventResponse.data.event
      const categories = ticketResponse.data.ticketCategories || []

      setEventName(event?.name || '')
      setMaximumCapacity(event?.maxCapacity ?? 100)
      setRegistrationStart(toDateTimeLocal(event?.registrationStart))
      setRegistrationEnd(toDateTimeLocal(event?.registrationEnd))
      setTickets(categories)
    } catch (error) {
      console.error('Unable to load ticket categories:', error)
      toast.error(
        error.response?.data?.message ||
          'Unable to load event ticket settings.'
      )
    } finally {
      setLoading(false)
    }
  }, [eventId])

  useEffect(() => {
    loadData()
  }, [loadData])

  const updateTicketField = (ticketId, field, value) => {
    setTickets((current) =>
      current.map((ticket) =>
        ticket._id === ticketId
          ? { ...ticket, [field]: value }
          : ticket
      )
    )
  }

  const validateTicket = (ticket) => {
    if (!ticket.name?.trim()) {
      toast.error('Please enter a ticket category name.')
      return false
    }

    if (
      ticket.quantity === '' ||
      !Number.isInteger(Number(ticket.quantity)) ||
      Number(ticket.quantity) < 1
    ) {
      toast.error('Ticket quantity must be a positive whole number.')
      return false
    }

    if (
      ticket.price === '' ||
      !Number.isFinite(Number(ticket.price)) ||
      Number(ticket.price) < 0
    ) {
      toast.error('Ticket price cannot be negative.')
      return false
    }

    return true
  }

  const handleAddTicket = async (event) => {
    event.preventDefault()

    if (!validateTicket(newTicket)) return

    const newTotal = totalTickets + Number(newTicket.quantity)

    if (newTotal > Number(maximumCapacity)) {
      toast.error('Ticket quantities cannot exceed the event capacity.')
      return
    }

    setAddingTicket(true)

    try {
      const response = await api.post(
        `/ticket-categories/${eventId}`,
        {
          name: newTicket.name.trim(),
          description: newTicket.description.trim(),
          price: Number(newTicket.price),
          quantity: Number(newTicket.quantity),
        }
      )

      const createdTicket = response.data.ticketCategory

      if (createdTicket) {
        setTickets((current) => [...current, createdTicket])
      } else {
        await loadData()
      }

      setNewTicket(emptyTicket)
      toast.success('Ticket category added successfully.')
    } catch (error) {
      console.error('Add ticket error:', error)
      toast.error(
        error.response?.data?.message ||
          'Unable to add ticket category.'
      )
    } finally {
      setAddingTicket(false)
    }
  }

  const handleUpdateTicket = async (ticket) => {
    if (!validateTicket(ticket)) return

    const updatedTotal = tickets.reduce(
      (total, item) =>
        total +
        (item._id === ticket._id
          ? Number(ticket.quantity)
          : Number(item.quantity || 0)),
      0
    )

    if (updatedTotal > Number(maximumCapacity)) {
      toast.error('Ticket quantities cannot exceed the event capacity.')
      return
    }

    setSavingTicketId(ticket._id)

    try {
      const response = await api.put(
        `/ticket-categories/${eventId}/${ticket._id}`,
        {
          name: ticket.name.trim(),
          description: ticket.description?.trim() || '',
          price: Number(ticket.price),
          quantity: Number(ticket.quantity),
          isActive: ticket.isActive,
          salesStart: ticket.salesStart || null,
          salesEnd: ticket.salesEnd || null,
        }
      )

      const updatedTicket = response.data.ticketCategory

      if (updatedTicket) {
        setTickets((current) =>
          current.map((item) =>
            item._id === ticket._id ? updatedTicket : item
          )
        )
      } else {
        await loadData()
      }

      toast.success('Ticket category updated.')
    } catch (error) {
      console.error('Update ticket error:', error)
      toast.error(
        error.response?.data?.message ||
          'Unable to update ticket category.'
      )
    } finally {
      setSavingTicketId(null)
    }
  }

  const handleDeleteTicket = async (ticket) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${ticket.name}"?`
    )

    if (!confirmed) return

    setDeletingTicketId(ticket._id)

    try {
      await api.delete(
        `/ticket-categories/${eventId}/${ticket._id}`
      )

      setTickets((current) =>
        current.filter((item) => item._id !== ticket._id)
      )

      toast.success('Ticket category deleted.')
    } catch (error) {
      console.error('Delete ticket error:', error)
      toast.error(
        error.response?.data?.message ||
          'Unable to delete ticket category.'
      )
    } finally {
      setDeletingTicketId(null)
    }
  }

  const handleSaveSettings = async () => {
    const capacity = Number(maximumCapacity)

    if (!Number.isInteger(capacity) || capacity < 1) {
      toast.error('Maximum capacity must be a positive whole number.')
      return
    }

    if (totalTickets > capacity) {
      toast.error(
        `Your ticket categories allocate ${totalTickets} tickets, but capacity is ${capacity}.`
      )
      return
    }

    if (registrationStart && registrationEnd) {
      if (new Date(registrationEnd) <= new Date(registrationStart)) {
        toast.error(
          'Registration end must be after registration start.'
        )
        return
      }
    }

    setSavingSettings(true)

    try {
      await api.put(`/events/${eventId}`, {
        maxCapacity: capacity,
        registrationStart: toISOStringOrUndefined(registrationStart),
        registrationEnd: toISOStringOrUndefined(registrationEnd),
      })

      toast.success('Event ticket settings saved successfully.')
      await loadData()
    } catch (error) {
      console.error('Save event settings error:', error)
      toast.error(
        error.response?.data?.message ||
          'Unable to save event settings.'
      )
    } finally {
      setSavingSettings(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
        <span className="ml-3 text-slate-600">
          Loading ticket categories...
        </span>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-violet-600 mb-3"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <h1 className="text-2xl font-bold text-slate-900">
            Ticket Categories
          </h1>

          <p className="text-slate-500 mt-1">
            Manage tickets and registration capacity for {eventName}.
          </p>
        </div>

        <button
          onClick={loadData}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Capacity overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center gap-3 text-slate-500">
            <Users size={19} />
            <span className="text-sm">Maximum capacity</span>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-3">
            {maximumCapacity}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center gap-3 text-slate-500">
            <Ticket size={19} />
            <span className="text-sm">Allocated tickets</span>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-3">
            {totalTickets}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center gap-3 text-slate-500">
            <Users size={19} />
            <span className="text-sm">Remaining allocation</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600 mt-3">
            {remainingCapacity}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center gap-3 text-slate-500">
            <Ticket size={19} />
            <span className="text-sm">Tickets sold</span>
          </div>
          <p className="text-2xl font-bold text-violet-600 mt-3">
            {totalSold}
          </p>
        </div>
      </div>

      {/* Registration settings */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <CalendarDays className="text-violet-600" size={21} />
          <div>
            <h2 className="font-semibold text-slate-900">
              Registration Settings
            </h2>
            <p className="text-sm text-slate-500">
              Configure the event capacity and registration period.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Maximum event capacity
            </label>
            <input
              type="number"
              min="1"
              value={maximumCapacity}
              onChange={(e) => setMaximumCapacity(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Registration starts
            </label>
            <input
              type="datetime-local"
              value={registrationStart}
              onChange={(e) => setRegistrationStart(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Registration ends
            </label>
            <input
              type="datetime-local"
              value={registrationEnd}
              onChange={(e) => setRegistrationEnd(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            onClick={handleSaveSettings}
            disabled={savingSettings}
            className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white px-5 py-3 rounded-xl font-medium"
          >
            {savingSettings ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            Save Settings
          </button>
        </div>
      </section>

      {/* Existing ticket categories */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Existing Ticket Categories
            </h2>
            <p className="text-sm text-slate-500">
              Changes are saved to your database.
            </p>
          </div>

          <span className="text-sm text-slate-500">
            {tickets.length} categories
          </span>
        </div>

        {tickets.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center">
            <Ticket
              size={35}
              className="mx-auto text-slate-400 mb-3"
            />
            <h3 className="font-semibold text-slate-800">
              No ticket categories yet
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Add your first ticket category below.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {tickets.map((ticket) => (
              <div
                key={ticket._id}
                className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
                      <Ticket size={18} />
                    </div>
                    <span className="font-semibold text-slate-800">
                      Ticket details
                    </span>
                  </div>

                  <button
                    onClick={() => handleDeleteTicket(ticket)}
                    disabled={deletingTicketId === ticket._id}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-50"
                    title="Delete category"
                  >
                    {deletingTicketId === ticket._id ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Trash2 size={17} />
                    )}
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Category name
                  </label>
                  <input
                    value={ticket.name}
                    onChange={(e) =>
                      updateTicketField(
                        ticket._id,
                        'name',
                        e.target.value
                      )
                    }
                    className={smallInputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows="2"
                    value={ticket.description || ''}
                    onChange={(e) =>
                      updateTicketField(
                        ticket._id,
                        'description',
                        e.target.value
                      )
                    }
                    className={smallInputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={ticket.price}
                      onChange={(e) =>
                        updateTicketField(
                          ticket._id,
                          'price',
                          e.target.value
                        )
                      }
                      className={smallInputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Quantity
                    </label>
                    <input
                      type="number"
                      min={ticket.sold || 1}
                      value={ticket.quantity}
                      onChange={(e) =>
                        updateTicketField(
                          ticket._id,
                          'quantity',
                          e.target.value
                        )
                      }
                      className={smallInputClass}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm text-slate-500">
                  <span>Sold: {ticket.sold || 0}</span>
                  <span>
                    Available:{' '}
                    {Math.max(
                      0,
                      Number(ticket.quantity || 0) -
                        Number(ticket.sold || 0)
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={ticket.isActive !== false}
                      onChange={(e) =>
                        updateTicketField(
                          ticket._id,
                          'isActive',
                          e.target.checked
                        )
                      }
                      className="accent-violet-600"
                    />
                    Active
                  </label>

                  <button
                    onClick={() => handleUpdateTicket(ticket)}
                    disabled={savingTicketId === ticket._id}
                    className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white px-4 py-2 rounded-lg text-sm font-medium"
                  >
                    {savingTicketId === ticket._id ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Save size={15} />
                    )}
                    Save Changes
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Add ticket category */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
            <Plus size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Add Ticket Category
            </h2>
            <p className="text-sm text-slate-500">
              Create another ticket type for this event.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddTicket} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Category name
              </label>
              <input
                required
                placeholder="e.g. General Admission"
                value={newTicket.name}
                onChange={(e) =>
                  setNewTicket({
                    ...newTicket,
                    name: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Description
              </label>
              <input
                placeholder="Describe what's included"
                value={newTicket.description}
                onChange={(e) =>
                  setNewTicket({
                    ...newTicket,
                    description: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Ticket price (₹)
              </label>
              <input
                type="number"
                min="0"
                required
                value={newTicket.price}
                onChange={(e) =>
                  setNewTicket({
                    ...newTicket,
                    price: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Quantity
              </label>
              <input
                type="number"
                min="1"
                required
                value={newTicket.quantity}
                onChange={(e) =>
                  setNewTicket({
                    ...newTicket,
                    quantity: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={addingTicket}
              className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white px-5 py-3 rounded-xl font-medium"
            >
              {addingTicket ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Plus size={17} />
              )}
              Add Ticket Category
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
