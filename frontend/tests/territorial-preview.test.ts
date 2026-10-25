import { afterEach, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import type { ViteDevServer, Connect } from 'vite';
import { territorialPreviewPlugin } from '../territorialPreviewPlugin';
const dirs: string[]=[];
afterEach(()=>{dirs.forEach(d=>rmSync(d,{recursive:true,force:true}));dirs.length=0;});
const external=()=>{const dir=mkdtempSync(join(tmpdir(),'territorial-test-'));dirs.push(dir);const file=join(dir,'preview.json');writeFileSync(file,JSON.stringify({sentinel:'EXTERNAL_NOT_FOR_BUILD'}));return file;};
describe('piloto externo separado del paquete público',()=>{
  it('no se activa sin configuración, rechaza rutas relativas y recursos del repositorio',()=>{
    expect(territorialPreviewPlugin(resolve('.'),undefined)).toBeNull();
    expect(()=>territorialPreviewPlugin(resolve('.'),'relative.json')).toThrow(/absoluta/);
    expect(()=>territorialPreviewPlugin(resolve('.'),resolve('public/data/manifest.json'))).toThrow(/fuera del repositorio/);
    const file=external(),link=join(file,'..','link.json');symlinkSync(resolve('public/data/manifest.json'),link);
    expect(()=>territorialPreviewPlugin(resolve('.'),link)).toThrow(/fuera del repositorio/);
  });
  it('solo registra middleware dev, sirve JSON sin caché y no expone rutas arbitrarias',()=>{
    const plugin=territorialPreviewPlugin(resolve('.'),external())!;
    expect(plugin.apply).toBe('serve'); expect(plugin).not.toHaveProperty('generateBundle'); expect(plugin).not.toHaveProperty('configurePreviewServer');
    let handler!: Connect.NextHandleFunction;
    const configure=plugin.configureServer as (server: ViteDevServer)=>void;
    configure({middlewares:{use:(fn:Connect.NextHandleFunction)=>{handler=fn;}}} as unknown as ViteDevServer);
    const next=vi.fn(),end=vi.fn(),setHeader=vi.fn();
    handler({url:'/otra',method:'GET'} as never,{end,setHeader} as never,next);expect(next).toHaveBeenCalledOnce();
    handler({url:'/__territorial-preview',method:'GET'} as never,{end,setHeader} as never,next);
    expect(setHeader).toHaveBeenCalledWith('Cache-Control','no-store');expect(end).toHaveBeenCalledWith(JSON.stringify({sentinel:'EXTERNAL_NOT_FOR_BUILD'}));
    const res={statusCode:200,end,setHeader};handler({url:'/__territorial-preview',method:'POST'} as never,res as never,next);expect(res.statusCode).toBe(405);
  });
});
