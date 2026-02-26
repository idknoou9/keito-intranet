'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileUpload } from '@/modules/file-upload';

type ProjectOption = {
  id: string;
  code: string;
  name: string;
};

interface R2UploadLabProps {
  projects: ProjectOption[];
}

const defaultModuleOptions = [
  { label: 'Inbox', value: 'inbox' },
  { label: 'EEPP', value: 'eepp' },
  { label: 'RDI', value: 'rdi' },
  { label: 'Bitácora', value: 'bitacora' },
  { label: 'Documentos', value: 'documents' },
  { label: 'Otro', value: 'other' },
] as const;

export function R2UploadLab({ projects }: R2UploadLabProps) {
  const router = useRouter();
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id ?? '');
  const [moduleValue, setModuleValue] = useState<(typeof defaultModuleOptions)[number]['value']>('inbox');
  const [customModule, setCustomModule] = useState('laboratorio');

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedProjectId) ?? projects[0],
    [projects, selectedProjectId]
  );

  if (!selectedProject) {
    return <p className="text-sm text-slate-500">No hay proyectos para probar R2.</p>;
  }

  const moduleName = moduleValue === 'other' ? customModule.trim() || 'laboratorio' : moduleValue;

  return (
    <section className="card space-y-4">
      <div>
        <p className="meta-label">R2 Lab</p>
        <h2 className="mt-1 text-lg font-semibold text-[var(--brand-text)]">Subida manual de pruebas</h2>
        <p className="mt-1 text-sm text-slate-500">Genera signed URLs y sube archivos al bucket R2 desde la intranet.</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Proyecto
          <select
            className="input mt-1.5"
            value={selectedProject.id}
            onChange={(event) => setSelectedProjectId(event.target.value)}
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.code} - {project.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Módulo destino
          <select
            className="input mt-1.5"
            value={moduleValue}
            onChange={(event) => setModuleValue(event.target.value as (typeof defaultModuleOptions)[number]['value'])}
          >
            {defaultModuleOptions.map((moduleOption) => (
              <option key={moduleOption.value} value={moduleOption.value}>
                {moduleOption.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {moduleValue === 'other' ? (
        <label className="block text-sm font-medium text-slate-700">
          Nombre módulo
          <input
            className="input mt-1.5"
            type="text"
            value={customModule}
            onChange={(event) => setCustomModule(event.target.value)}
            placeholder="ej. control-calidad"
          />
        </label>
      ) : null}

      <FileUpload
        projectId={selectedProject.id}
        projectCode={selectedProject.code}
        moduleName={moduleName}
        onUploaded={() => router.refresh()}
      />
    </section>
  );
}
