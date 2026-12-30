// The genetic code and the building blocks of proteins.
export const amino={
  Met:['metionin','#f2c14e'],Val:['valin','#57b894'],His:['histidin','#5b8def'],Leu:['leucin','#3fa7a3'],Thr:['treonin','#c77dff'],
  Pro:['prolin','#ff9f6e'],Glu:['glutaminsyre','#ef5d60'],Lys:['lysin','#4f7dff'],Ser:['serin','#d98fe0'],Ala:['alanin','#9bc53d'],
  Gly:['glycin','#cfd8dc'],Asn:['asparagin','#e0a3c8'],Asp:['asparaginsyre','#e4572e'],Gln:['glutamin','#f28ab2'],Arg:['arginin','#3d6fe0'],
  Phe:['fenylalanin','#8a7f5c'],Tyr:['tyrosin','#a98467'],Trp:['tryptofan','#8067b7'],Cys:['cystein','#e9d758'],Ile:['isoleucin','#4c9f70']
};
export const aminoName=short=>amino[short]?.[0]??'stopp';
export const aminoColor=short=>amino[short]?.[1]??'#ff5d5d';
const order='UCAG',row='Phe Phe Leu Leu Ser Ser Ser Ser Tyr Tyr Stopp Stopp Cys Cys Stopp Trp Leu Leu Leu Leu Pro Pro Pro Pro His His Gln Gln Arg Arg Arg Arg Ile Ile Ile Met Thr Thr Thr Thr Asn Asn Lys Lys Ser Ser Arg Arg Val Val Val Val Ala Ala Ala Ala Asp Asp Glu Glu Gly Gly Gly Gly'.split(' ');
export const codeOrder=order;
export const translate=codon=>row[order.indexOf(codon[0])*16+order.indexOf(codon[1])*4+order.indexOf(codon[2])];
export const codons=text=>text.match(/.{3}/g)??[];
export const readAll=text=>{const out=[];for (const codon of codons(text)) {const a=translate(codon);out.push(a);if (a==='Stopp') break;}return out;};
export const toRna=text=>text.replaceAll('T','U');
// The first part of the gene for beta-globin, one of the chains in haemoglobin. The coding strand.
export const globin='ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGC';
export const sickle=globin.slice(0,19)+'T'+globin.slice(20);
