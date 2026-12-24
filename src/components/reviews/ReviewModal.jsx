import { personInitials } from '../../lib/utils';
import { useState } from 'react';
import { ArrowRight, User, VideoCamera as Video } from '@phosphor-icons/react';
import { AREAS, STAGES, PRIORITIES } from '../../constants/workflow';
import { AppSelect } from '../common/AppSelect';
import { MultiCheckSelect, AssigneeOption } from '../common/MultiCheckSelect';
import { SelectField, Modal } from '../common/ui';
import { Field, TextField, TextAreaField } from '../common/Field';

export function ReviewModal({ onClose, onSave, meetings = [], team = [] }) {
  const teamNames = team.map(t => t.name);
  const [form, setForm] = useState({title:'',description:'',area:'Design',priority:'Major',status:'Open',stage:'Planning',assignee:'',assignees:[],startDate:'',due:'',meetingId:''});
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const submit = async event => {
    event.preventDefault();
    if (!form.title.trim() || pending) return;
    setPending(true); setError('');
    try { await onSave({ ...form, title: form.title.trim() }); }
    catch (failure) { setError(failure.message || 'Could not create task. Please try again.'); }
    finally { setPending(false); }
  };
  const edit = (key,val)=>setForm(x=>({...x,[key]:val}));
  const setAssignees = list => setForm(x => ({ ...x, assignees: list, assignee: list[0] || '' }));
  const meetingOptions = [{ value: '', label: 'No related meeting' }, ...meetings.map(m => ({ value: m.id, label: m.title }))];
  return <Modal pending={pending} title="Create task" subtitle="Add a new task to this project. You can fill in more details after creation." onClose={onClose}><form onSubmit={submit}><TextField label="Title" autoFocus value={form.title} onChange={e=>edit('title',e.target.value)} placeholder="e.g. Fix pagination bug on list view" required/><TextAreaField label="Description" value={form.description} onChange={e=>edit('description',e.target.value)} placeholder="Add context, links, or acceptance criteria…"/><div className="form-grid"><SelectField label="Status" value={form.status} values={['Open','In Progress','Review','Resolved','Rejected']} onChange={v=>edit('status',v)}/><SelectField label="Priority" value={form.priority} values={PRIORITIES} onChange={v=>edit('priority',v)}/><SelectField label="Phase" value={form.stage} values={STAGES} onChange={v=>edit('stage',v)}/><SelectField label="Team" value={form.area} values={AREAS} onChange={v=>edit('area',v)}/><Field label="Assignees" icon={User}><MultiCheckSelect prefix={form.assignees.length > 0 ? <span className="team-avatar-stack">{form.assignees.slice(0, 3).map((name, idx) => <span key={name} className={`mini-avatar avatar-bg-${idx % 3}`}>{personInitials(name)}</span>)}</span> : null} icon={form.assignees.length === 0 ? User : undefined} values={form.assignees} options={teamNames.map((name, idx) => ({ value: name, label: name, index: idx }))} onChange={setAssignees} placeholder="Unassigned" ariaLabel="Assignees" emptyLabel="No team members yet" renderOption={(item, active) => <AssigneeOption name={item.label} index={item.index || 0} />}/></Field><Field label="Related meeting" icon={Video}><AppSelect value={form.meetingId} options={meetingOptions} onChange={v => edit('meetingId', v)} placeholder="No related meeting" ariaLabel="Related meeting"/></Field></div><div className="form-grid"><TextField label="Start date" type="date" value={form.startDate} onChange={e=>edit('startDate',e.target.value)}/><TextField label="Due date" type="date" value={form.due} onChange={e=>edit('due',e.target.value)}/></div>{error && <p className="form-error" role="alert">{error}</p>}<div className="modal-actions"><button disabled={pending} type="button" className="text-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={pending || !form.title.trim()}>{pending ? 'Creating…' : 'Create task'} <ArrowRight size={16}/></button></div></form></Modal>;
}
