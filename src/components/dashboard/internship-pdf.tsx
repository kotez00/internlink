
import { InternshipPosting } from '@/lib/types';
import { Logo } from '../logo';
import { Briefcase, Building, Calendar, Clock, DollarSign, Globe, MapPin } from 'lucide-react';
import { format, isValid } from 'date-fns';

export function InternshipPdf({ internship }: { internship: InternshipPosting }) {
  if (!internship) return null;

  const requirementsList = Array.isArray(internship.requirements) 
    ? internship.requirements 
    : (internship.requirements || '').split('\n').filter(r => r.trim() !== '');

  const responsibilitiesList = Array.isArray(internship.responsibilities) 
    ? internship.responsibilities 
    : (internship.responsibilities || '').split('\n').filter(r => r.trim() !== '');

  const applicationDeadline = new Date(internship.applicationDeadline);
  const startDate = new Date(internship.startDate);
  const endDate = new Date(internship.endDate);

  return (
    <div className="bg-white text-black p-12 font-body" style={{ fontFamily: 'Inter, sans-serif' }}>
      <header className="flex justify-between items-center border-b-2 border-gray-200 pb-4 mb-8">
        <Logo imageClassName="h-20" />
        <div className="text-right">
            <h1 className="font-headline text-3xl font-bold text-gray-800">{internship.title}</h1>
            <p className="text-lg text-gray-600">{internship.companyName || 'A Company'}</p>
        </div>
      </header>

      <main className="space-y-8">
        <section>
          <h2 className="font-headline text-xl font-semibold border-b border-gray-200 mb-4 pb-2 text-gray-700">Opportunity Details</h2>
          <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm text-gray-600">
            <div className="flex items-start gap-3"><MapPin className="h-4 w-4 mt-0.5 text-gray-500" /> <span>{internship.location}</span></div>
            <div className="flex items-start gap-3"><Briefcase className="h-4 w-4 mt-0.5 text-gray-500" /> <span>{internship.employmentType}</span></div>
            <div className="flex items-start gap-3"><Calendar className="h-4 w-4 mt-0.5 text-gray-500" /> <span>Apply by {isValid(applicationDeadline) ? format(applicationDeadline, 'PPP') : 'N/A'}</span></div>
            {internship.isPaid ? (
                <div className="flex items-start gap-3"><DollarSign className="h-4 w-4 mt-0.5 text-gray-500" /> <span>{internship.compensation || 'Paid'}</span></div>
            ) : (
                <div className="flex items-start gap-3"><DollarSign className="h-4 w-4 mt-0.5 text-gray-500" /> <span>Unpaid</span></div>
            )}
             <div className="flex items-start gap-3 col-span-2"><Clock className="h-4 w-4 mt-0.5 text-gray-500" /> <span>Duration: {isValid(startDate) ? format(startDate, 'MMM yyyy') : 'N/A'} to {isValid(endDate) ? format(endDate, 'MMM yyyy') : 'N/A'}</span></div>
          </div>
        </section>

        <section>
          <h2 className="font-headline text-xl font-semibold border-b border-gray-200 mb-4 pb-2 text-gray-700">Description</h2>
          <p className="text-sm whitespace-pre-wrap text-gray-800">{internship.description}</p>
        </section>

        {responsibilitiesList.length > 0 && (
          <section>
            <h2 className="font-headline text-xl font-semibold border-b border-gray-200 mb-4 pb-2 text-gray-700">Responsibilities</h2>
            <ul className="list-disc space-y-2 pl-5 text-sm text-gray-800">
              {responsibilitiesList.map((res, index) => (
                <li key={index}>{res}</li>
              ))}
            </ul>
          </section>
        )}

        {requirementsList.length > 0 && (
          <section>
            <h2 className="font-headline text-xl font-semibold border-b border-gray-200 mb-4 pb-2 text-gray-700">Requirements</h2>
            <ul className="list-disc space-y-2 pl-5 text-sm text-gray-800">
              {requirementsList.map((req, index) => (
                <li key={index}>{req}</li>
              ))}
            </ul>
          </section>
        )}

        {internship.requiredSkills && internship.requiredSkills.length > 0 && (
          <section>
            <h2 className="font-headline text-xl font-semibold border-b border-gray-200 mb-4 pb-2 text-gray-700">Key Skills</h2>
            <div className="flex flex-wrap gap-2">
                {internship.requiredSkills.map(skill => (
                    <span key={skill} className="bg-gray-100 rounded-md px-3 py-1 text-xs font-medium text-gray-700 border border-gray-200">{skill}</span>
                ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="font-headline text-xl font-semibold border-b border-gray-200 mb-4 pb-2 text-gray-700">About {internship.companyName || 'the Company'}</h2>
          {internship.companyDescription && <p className="text-sm mb-4 whitespace-pre-wrap text-gray-800">{internship.companyDescription}</p>}
          <div className="flex items-center gap-6 text-sm text-gray-600">
            {internship.companyIndustry && <div className="flex items-center gap-2"><Building className="h-4 w-4" /> <span>{internship.companyIndustry}</span></div>}
            {internship.companyWebsiteUrl && <div className="flex items-center gap-2"><Globe className="h-4 w-4" /> <span>{internship.companyWebsiteUrl}</span></div>}
          </div>
        </section>
      </main>

       <footer className="text-center text-xs text-gray-400 mt-12 pt-4 border-t border-gray-200">
         <p>Downloaded from InternLink - Find Your Future, Today.</p>
      </footer>
    </div>
  );
}
