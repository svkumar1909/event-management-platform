
import { CalendarDays, Users, Ticket, ArrowRight } from 'lucide-react'

function App() {
  return (
    <div className="min-h-screen bg-base-200 flex items-center justify-center p-6">
      <div className="card bg-base-100 shadow-2xl w-full max-w-xl">
        <div className="card-body items-center text-center p-10">
          <div className="bg-primary text-primary-content p-4 rounded-2xl mb-4">
            <CalendarDays size={42} />
          </div>

          <h1 className="text-4xl font-bold text-primary">
            Eventify
          </h1>

          <p className="text-base-content/70 mt-2">
            Create, manage and host amazing events in one place.
          </p>

          <div className="flex flex-wrap justify-center gap-3 my-6">
            <div className="badge badge-outline gap-2 p-4">
              <CalendarDays size={16} /> Events
            </div>

            <div className="badge badge-outline gap-2 p-4">
              <Users size={16} /> Participants
            </div>

            <div className="badge badge-outline gap-2 p-4">
              <Ticket size={16} /> Tickets
            </div>
          </div>

          <button className="btn btn-primary btn-wide">
            Get Started <ArrowRight size={18} />
          </button>

          <div className="badge badge-success badge-outline mt-6">
            Frontend configured successfully
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
