import { useEffect, useState } from 'react'
import api from '../services/api'
import { Student } from '../types'

const CLASS_OPTIONS = ['10th', '12th'] as const
type ClassOption = (typeof CLASS_OPTIONS)[number]

export default function Students() {
  const [students10, setStudents10] = useState<Student[]>([])
  const [students12, setStudents12] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<ClassOption>('10th')
  const [showModal, setShowModal] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    roll_number: '',
    class_name: '10th' as ClassOption,
    subject: '',
  })

  const fetchStudents = async () => {
    try {
      const [res10, res12] = await Promise.all([
        api.get<Student[]>('/students?class_name=10th'),
        api.get<Student[]>('/students?class_name=12th'),
      ])
      setStudents10(res10.data)
      setStudents12(res12.data)
    } catch (error) {
      console.error('Failed to fetch students:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStudents()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingStudent) {
        await api.put(`/students/${editingStudent.id}`, {
          name: formData.name,
          roll_number: parseInt(formData.roll_number),
          class_name: formData.class_name,
          subject: formData.subject,
        })
      } else {
        await api.post('/students', {
          name: formData.name,
          roll_number: parseInt(formData.roll_number),
          class_name: formData.class_name,
          subject: formData.subject,
        })
      }
      setShowModal(false)
      setEditingStudent(null)
      setFormData({ name: '', roll_number: '', class_name: '10th', subject: '' })
      fetchStudents()
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to save student')
    }
  }

  const handleEdit = (student: Student) => {
    setEditingStudent(student)
    setFormData({
      name: student.name,
      roll_number: student.roll_number.toString(),
      class_name: (student.class_name === '10th' ? '10th' : '12th') as ClassOption,
      subject: student.subject,
    })
    setShowModal(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this student?')) return
    try {
      await api.delete(`/students/${id}`)
      fetchStudents()
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to delete student')
    }
  }

  const openAddModal = (forClass: ClassOption) => {
    setEditingStudent(null)
    setFormData({
      name: '',
      roll_number: '',
      class_name: forClass,
      subject: '',
    })
    setShowModal(true)
  }

  const currentList = activeTab === '10th' ? students10 : students12

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center mb-6">
        <div className="sm:flex-auto">
          <h1 className="text-3xl font-bold text-gray-900">Students</h1>
          <p className="mt-2 text-sm text-gray-600">
            10th and 12th class students – managed separately
          </p>
        </div>
      </div>

      {/* Tabs: 10th Class | 12th Class */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('10th')}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === '10th'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            10th Class ({students10.length})
          </button>
          <button
            onClick={() => setActiveTab('12th')}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === '12th'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            12th Class ({students12.length})
          </button>
        </nav>
      </div>

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          {activeTab === '10th' ? '10th Class' : '12th Class'} Students
        </h2>
        <button
          onClick={() => openAddModal(activeTab)}
          className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
        >
          Add {activeTab} Student
        </button>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {currentList.length === 0 ? (
            <li className="px-4 py-8 text-center text-gray-500">
              No students in {activeTab} class. Click &quot;Add {activeTab} Student&quot; to add.
            </li>
          ) : (
            currentList.map((student) => (
              <li key={student.id}>
                <div className="px-4 py-4 sm:px-6 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{student.name}</p>
                    <p className="text-sm text-gray-500">
                      Roll: {student.roll_number} | Subject: {student.subject}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(student)}
                      className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(student.id)}
                      className="text-red-600 hover:text-red-900 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              {editingStudent ? 'Edit Student' : `Add ${formData.class_name} Class Student`}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <input
                  type="text"
                  required
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Roll Number</label>
                <input
                  type="number"
                  required
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  value={formData.roll_number}
                  onChange={(e) => setFormData({ ...formData, roll_number: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Class</label>
                <select
                  required
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  value={formData.class_name}
                  onChange={(e) =>
                    setFormData({ ...formData, class_name: e.target.value as ClassOption })
                  }
                >
                  <option value="10th">10th</option>
                  <option value="12th">12th</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Subject</label>
                <input
                  type="text"
                  required
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                />
              </div>
              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="flex-1 rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false)
                    setEditingStudent(null)
                  }}
                  className="flex-1 rounded-md bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
