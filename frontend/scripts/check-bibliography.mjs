#!/usr/bin/env node
/** Informe local reproducible; no consulta HTTP ni altera catálogos o aprobaciones. */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { buildBibliography, validateBibliography, identityRegistry } from '../src/bibliography/catalog.mjs';
import { loadReview, defaultPaths } from './lib/publication.mjs';

const root=resolve(dirname(fileURLToPath(import.meta.url)), '..');
const paths=defaultPaths(root), r=loadReview(paths.data), start=performance.now();
const model=buildBibliography({sources:r.json('sources.json'),editorial:r.ed,narrativeEvents:r.events,narrativeGeo:r.camera,places:r.places,resources:r.resources,geoBase:r.json('geo/base/base-fisica-sudamerica.json')});
const elapsed=performance.now()-start, errors=validateBibliography(model);
const report={
  baseCommit:'05bb89162d1a1bee2113232da5332ba3980db958',
  method:'Derivación local de catálogos originales. Sin consulta HTTP ni nuevo cotejo histórico o de derechos.',
  counts:{identities:model.entries.length,codes:model.entries.filter(e=>e.code).length,unresolvedIdentities:model.entries.filter(e=>!e.code).length,aliases:model.byAlias.size,uses:model.entries.reduce((n,e)=>n+e.uses.length,0),contextUses:model.entries.reduce((n,e)=>n+e.uses.filter(u=>u.relation==='context').length,0),consolidatedEntries:model.entries.filter(e=>e.variants.length>1).length,registryAliases:identityRegistry.reduce((n,e)=>n+e.aliases.length,0),entriesWithStructuralWarnings:model.entries.filter(e=>e.issues.length).length,variantsMissingAuthor:model.entries.flatMap(e=>e.variants).filter(v=>!v.author).length,variantsMissingDate:model.entries.flatMap(e=>e.variants).filter(v=>!v.date).length,malformedOrMissingVariants:model.entries.flatMap(e=>e.variants).filter(v=>v.incomplete).length,realApprovals:JSON.parse(readFileSync(paths.ledger,'utf8')).aprobaciones.length},
  integrityErrors:errors,
  validationMode:'La revisión admite fichas incompletas identificadas; las citas incompletas o internas bloquean su unidad en el control público.',
  strictPublicationCitationErrors:validateBibliography(model,'public'),
  unresolved:model.entries.filter(e=>!e.code).map(e=>({id:e.id,aliases:e.variants.map(v=>v.alias),issues:e.issues})),
  humanReview:model.entries.filter(e=>e.issues.length||e.variants.some(v=>!v.author||!v.date)).map(e=>({code:e.code,id:e.id,issues:e.issues,variants:e.variants.map(v=>({alias:v.alias,incomplete:v.incomplete,missingAuthor:!v.author,missingDate:!v.date,hasLink:!!(v.urls.length||v.localAsset),declaredVerification:v.verification,internal:v.internal}))})),
  consolidated:model.entries.filter(e=>e.variants.length>1).map(e=>({code:e.code,id:e.id,aliases:e.variants.map(v=>v.alias)})),
  caution:'La consolidación sigue las correspondencias de 7F-A; conserva manifestaciones, derechos y localizadores distintos. Revisar la equivalencia documental y cada afirmación antes de aprobar. Una ficha catalogada no equivale a una obra cotejada ni a una licencia comprobada.',
};
if(process.argv.includes('--report')) {
  const file=process.argv[process.argv.indexOf('--report')+1];
  if(!file)throw Error('Falta ruta para --report');
  writeFileSync(resolve(root,file),JSON.stringify(report,null,2)+'\n');
}
console.log(JSON.stringify({counts:report.counts,integrityErrors:errors,resolutionMilliseconds:Number(elapsed.toFixed(2))},null,2));
if(errors.length)process.exitCode=1;
