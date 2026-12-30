# Reads the atoms of a structure from the Protein Data Bank. Files: $GENER_ARV_WORK/pdb/<ID>.cif.gz
import os,gzip,numpy as np,shlex,re
D=os.environ['GENER_ARV_WORK'].rstrip('/')+'/pdb/'
def load(id,model=1):
    """atoms: dict arrays xyz, el, name, res, chain(auth), seq, ent, het"""
    out=dict(xyz=[],el=[],name=[],res=[],chain=[],seq=[],ent=[],het=[]);cols=[];on=False
    with gzip.open(D+id+'.cif.gz','rt') as f:
        for l in f:
            if l.startswith('_atom_site.'): cols.append(l.strip().split('.')[1]);on=True;continue
            if on:
                if l.startswith('#'): break
                p=l.split()
                if len(p)!=len(cols):
                    p=shlex.split(l)
                g=lambda k:p[cols.index(k)]
                if 'idx' not in out: out['idx']={k:cols.index(k) for k in cols}
                I=out['idx']
                if I.get('pdbx_PDB_model_num') is not None and p[I['pdbx_PDB_model_num']]!=str(model): continue
                if p[I['type_symbol']]=='H' or p[I['label_comp_id']]=='HOH' or p[I['label_alt_id']] not in '.A?': continue
                out['xyz'].append((float(p[I['Cartn_x']]),float(p[I['Cartn_y']]),float(p[I['Cartn_z']])))
                out['el'].append(p[I['type_symbol']]);out['name'].append(p[I['label_atom_id']].strip('"'));out['res'].append(p[I['label_comp_id']])
                out['chain'].append(p[I['auth_asym_id']]);out['seq'].append(int(p[I['auth_seq_id']]) if p[I['auth_seq_id']] not in '.?' else -1)
                out['ent'].append(p[I['label_entity_id']]);out['het'].append(p[I['group_PDB']]=='HETATM')
    out.pop('idx',None)
    return {k:np.array(v) for k,v in out.items()}
def entities(id):
    t=gzip.open(D+id+'.cif.gz','rt').read();i=t.find('_entity.id');b=t[i:t.find('\n#',i)];return b
