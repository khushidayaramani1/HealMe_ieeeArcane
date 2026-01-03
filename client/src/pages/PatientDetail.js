import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getPatientById, getFollowups, getMedications, getRecords } from '../services/dataService';

const PatientDetail = () => {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [followups, setFollowups] = useState([]);
  const [medications, setMedications] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [patientRes, followupsRes, medicationsRes, recordsRes] = await Promise.all([
        getPatientById(id),
        getFollowups(),
        getMedications(),
        getRecords(),
      ]);

      setPatient(patientRes.data);
      const patientId = patientRes.data.patient_id;
      setFollowups(followupsRes.data.filter((f) => f.patient_id === patientId));
      setMedications(medicationsRes.data.filter((m) => m.patient_id === patientId));
      setRecords(recordsRes.data.filter((r) => r.patient_id === patientId));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching patient data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (!patient) {
    return <div className="text-center py-12">Patient not found</div>;
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">{patient.name}</h1>
        <p className="mt-2 text-gray-600">Patient Information & History</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mb-8">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Personal Information</h2>
          <dl className="grid grid-cols-1 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Email</dt>
              <dd className="mt-1 text-sm text-gray-900">{patient.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Phone</dt>
              <dd className="mt-1 text-sm text-gray-900">{patient.phone || '-'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Date of Birth</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : '-'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Blood Group</dt>
              <dd className="mt-1 text-sm text-gray-900">{patient.blood_group || '-'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Allergies</dt>
              <dd className="mt-1 text-sm text-gray-900">{patient.allergies || '-'}</dd>
            </div>
          </dl>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Stats</h2>
          <dl className="grid grid-cols-1 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Upcoming Follow-Ups</dt>
              <dd className="mt-1 text-2xl font-semibold text-gray-900">
                {followups.filter((f) => f.status === 'Scheduled').length}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Active Medications</dt>
              <dd className="mt-1 text-2xl font-semibold text-gray-900">
                {medications.filter((m) => m.status === 'Active').length}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Medical Records</dt>
              <dd className="mt-1 text-2xl font-semibold text-gray-900">{records.length}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Follow-Ups</h2>
        <div className="flow-root">
          <ul className="-my-5 divide-y divide-gray-200">
            {followups.slice(0, 5).map((followup) => (
              <li key={followup.id} className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{followup.reason || 'Follow-up'}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(followup.appointment_date).toLocaleDateString()} at {followup.appointment_time}
                    </p>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    followup.status === 'Scheduled' ? 'bg-blue-100 text-blue-800' :
                    followup.status === 'Completed' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {followup.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PatientDetail;

