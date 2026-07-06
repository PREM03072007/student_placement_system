import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Users, FileText, ExternalLink, Award } from 'lucide-react';

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const data = await api.get('/admin/students');
      if (data.success) {
        setStudents(data.students);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  return (
    <div className="border bg-card rounded-2xl p-6 shadow-sm space-y-6 text-left">
      <div className="flex justify-between items-center border-b pb-4">
        <div>
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            <span>Student Database Directory</span>
          </h2>
          <p className="text-xs text-muted-foreground">List of all students registered in the placement network.</p>
        </div>
        <span className="bg-primary/10 text-primary text-xs font-black px-2.5 py-1 rounded-full">
          Total: {students.length} Students
        </span>
      </div>

      {loading ? (
        <div className="space-y-3 py-6">
          <div className="h-6 bg-muted animate-pulse rounded"></div>
          <div className="h-20 bg-muted animate-pulse rounded"></div>
          <div className="h-20 bg-muted animate-pulse rounded"></div>
        </div>
      ) : students.length === 0 ? (
        <div className="py-12 text-center text-sm text-muted-foreground">
          No students are currently registered in the database.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-xs text-left divide-y">
            <thead className="bg-muted/40 uppercase font-bold text-muted-foreground">
              <tr>
                <th className="p-4">Roll Number</th>
                <th className="p-4">Name</th>
                <th className="p-4">Department</th>
                <th className="p-4">CGPA</th>
                <th className="p-4">Backlogs</th>
                <th className="p-4">Placement Status</th>
                <th className="p-4 text-center">Resume</th>
              </tr>
            </thead>
            <tbody className="divide-y font-semibold">
              {students.map((student) => (
                <tr key={student._id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4 font-mono font-bold text-primary">{student.rollNumber}</td>
                  <td className="p-4">
                    <p className="font-extrabold">{student.user?.name || 'N/A'}</p>
                    <p className="text-[10px] text-muted-foreground font-medium">{student.user?.email}</p>
                  </td>
                  <td className="p-4">{student.department}</td>
                  <td className="p-4 flex items-center gap-1 mt-1">
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                    <span>{student.cgpa}</span>
                  </td>
                  <td className="p-4">{student.backlogs}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${student.placementStatus === 'Placed' ? 'bg-emerald-100 text-emerald-800' : student.placementStatus === 'In-Process' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'}`}>
                      {student.placementStatus}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    {student.resumeUrl ? (
                      <a
                        href={`http://localhost:5000${student.resumeUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 text-[10px] font-bold transition-all shadow-sm"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>View CV</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-[10px] text-muted-foreground/60 font-medium">No Resume</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageStudents;
