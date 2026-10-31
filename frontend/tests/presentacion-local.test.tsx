import { describe, it, expect } from 'vitest';
import { isLocalPresentation } from '../src/story/buildMode';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('presentación exclusivamente local; sin autorizaciones nuevas', () => {
  it.each(['localhost','127.0.0.1','[::1]'])('solo se habilita en desarrollo y loopback: %s', host => {
    expect(isLocalPresentation(true,'presentacion',host)).toBe(true);
    expect(isLocalPresentation(false,'presentacion',host)).toBe(false);
    expect(isLocalPresentation(true,'public',host)).toBe(false);
    expect(isLocalPresentation(true,'development',host)).toBe(false);
  });
  it('no se activa para una dirección de red o un dominio publicado', () => {
    for(const host of ['192.168.1.2','atlas.example.org','localhost.example.org']) expect(isLocalPresentation(true,'presentacion',host)).toBe(false);
  });
  it('el epílogo conserva identidad y permisos y contiene exactamente el texto del autor', () => {
    const p=JSON.parse(readFileSync(resolve(__dirname,'../public/data/epilogo/epilogo.json'),'utf8'));
    expect(p).toMatchObject({id:'epilogo:malvinas-2026',year:2026,title:'Esto recién empieza',publicationApproved:false,publicable:false,status:'propuesta_en_revision_humana'});
    expect(p.paragraphs).toEqual([
      'Este proyecto nació con una idea: que nuestra historia no solo pueda leerse, sino también explorarse y recorrerse.',
      'Mi objetivo es que siga creciendo hasta convertirse en una herramienta educativa visual, libre y gratuita, que acerque la historia de nuestro territorio a cada vez más personas.',
      'Quiero que docentes y estudiantes puedan utilizarlo como complemento de los libros y materiales de estudio, para aprender, descubrir y comprender de otra manera los procesos que dieron forma a nuestro país.',
      'Sé que todavía hay mucho por investigar, incorporar y mejorar. Y justamente esa es mi intención: que este recorrido no termine acá, sino que sea el comienzo de algo mucho más grande.'
    ]);
  });
});
