// Links curtos das propostas: guarda os dados no Vercel Blob (store "propostas").
// POST /api/proposta  { dados }  -> { id }      (o link fica /p/<id>)
// GET  /api/proposta?id=<id>     -> dados da proposta
import { put, head } from '@vercel/blob';
import { randomBytes } from 'node:crypto';

const ALFABETO = 'abcdefghijkmnpqrstuvwxyz23456789'; // sem letras/números parecidos (l, o, 0, 1)
const ID_OK = /^[a-z2-9]{6}$/;
const caminho = (id) => `p/${id}.json`;

const novoId = () => [...randomBytes(6)].map((b) => ALFABETO[b % ALFABETO.length]).join('');

const existe = async (id) => {
  try { await head(caminho(id)); return true; } catch (e) { return false; }
};

// mesma estrutura que o gerar.js monta; recusa o que não parecer uma proposta
const valido = (d) => {
  if (!d || typeof d !== 'object') return false;
  const texto = (v, max) => typeof v === 'string' && v.length <= max;
  if (!texto(d.c, 120) || !d.c.trim() || !texto(d.p, 120) || !texto(d.n, 20) || !texto(d.e, 10)) return false;
  if (!Number.isFinite(d.v) || d.v < 0 || d.v > 365) return false;
  if (!Array.isArray(d.pl) || d.pl.length < 1 || d.pl.length > 3) return false;
  return d.pl.every((p) => p && texto(p.t, 60) && texto(p.d || '', 200)
    && Number.isFinite(p.v) && p.v > 0 && p.v < 1e8
    && Number.isInteger(p.x) && p.x >= 1 && p.x <= 24
    && Array.isArray(p.i) && p.i.length <= 20 && p.i.every((it) => texto(it, 160)));
};

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const id = String(req.query.id || '');
      if (!ID_OK.test(id)) return res.status(400).json({ erro: 'id inválido' });
      let info;
      try { info = await head(caminho(id)); } catch (e) { return res.status(404).json({ erro: 'proposta não encontrada' }); }
      const r = await fetch(info.url);
      if (!r.ok) return res.status(404).json({ erro: 'proposta não encontrada' });
      res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=86400');
      return res.status(200).json(await r.json());
    }

    if (req.method === 'POST') {
      const corpo = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const dados = corpo.dados;
      if (JSON.stringify(dados || '').length > 8000 || !valido(dados)) {
        return res.status(400).json({ erro: 'dados da proposta inválidos' });
      }
      let id = novoId();
      for (let t = 0; t < 4 && await existe(id); t++) id = novoId();
      await put(caminho(id), JSON.stringify(dados), {
        access: 'public', addRandomSuffix: false, contentType: 'application/json'
      });
      return res.status(201).json({ id });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ erro: 'método não permitido' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: 'falha ao salvar a proposta' });
  }
}
