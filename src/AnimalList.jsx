import BioStatus from './BioStatus.jsx';
import React,{useState} from 'react';
import {sortAnimals,latestPointage,muscleMean,workNumber} from './animal-list.js';
import {ageMonths,formatDate,currentWeight} from './herd.js';
export function PointageSummary({animal}){const s=latestPointage(animal),mean=muscleMean(animal);return <span className="pointage-summary">Pointage : {mean==null?'—':mean.toLocaleString('fr-FR',{maximumFractionDigits:1})+'/10'} <small>{mean!=null?'moyenne conformation (6 postes)':s?'incomplet':'non renseigné'} · État : {s?.values?.ETA??'—'}/10{s?.date?' · '+formatDate(s.date):''}</small></span>}
export default function AnimalList({
 animals,lots=[],onAnimal,onAction,shortlist,shortlistCount,showShortlist,
 onShowShortlist,onToggleAnimal,onClearShortlist
}){
 const [sortKey,setSortKey]=useState('number');
 const [direction,setDirection]=useState('asc');
 const labels={
  ARC:'Arrondi de culotte',DEE:'Dessus d’épaule',EPD:'Épaisseur du dessus',
  LAC:'Largeur de culotte',LAD:'Largeur du dos',LOC:'Longueur de culotte',ETA:'État corporel'
 };
 const sortOptions=[
  ['number','Identification'],['workNumber','Numéro de travail'],['age','Âge'],['race','Race'],
  ['pointage','Pointage · moyenne des 6 postes'],['europ','Classement EUROP estimé'],
  ['entryDate','Date d’entrée'],...Object.entries(labels),['originBreeder','Éleveur de provenance']
 ];
 return <>
  <div className="herd-sort">
   <label>Trier les bovins par
    <select value={sortKey} onChange={event=>{
     setSortKey(event.target.value);
     if(event.target.value==='workNumber')setDirection('asc');
    }}>
     {sortOptions.map(([value,label])=><option key={value} value={value}>{label}</option>)}
    </select>
   </label>
   <label>Ordre du tri
    <select value={direction} onChange={event=>setDirection(event.target.value)}>
     <option value="asc">Croissant</option>
     <option value="desc">Décroissant</option>
    </select>
   </label>
  </div>
  <div className="toolbar">
   <button type="button" className={showShortlist?'primary':'outline'} aria-pressed={showShortlist}
    disabled={!shortlistCount&&!showShortlist} onClick={onShowShortlist}>
    {showShortlist?'Revenir au cheptel':`Pré-liste (${shortlistCount})`}
   </button>
   {shortlistCount>0&&<button type="button" className="outline" onClick={onClearShortlist}>
    Vider la pré-liste
   </button>}
  </div>
  {showShortlist?<h3>Pré-liste · {shortlistCount} {shortlistCount===1?'bovin':'bovins'}</h3>
   :<p className="hint">Cochez les bovins à pointer ou à peser pour les ajouter à la pré-liste.</p>}
  {sortKey==='pointage'&&<p className="hint">La moyenne utilise les six postes de conformation du dernier pointage quand ils sont tous renseignés. L’état reste séparé.</p>}
  {sortKey==='europ'&&<p className="hint">EUROP estimé sur le vivant. Le tri croissant suit P → O → R → U → E, puis − / = / +, puis l’état de 1 à 5. Les valeurs absentes figurent en fin de liste.</p>}
  <div className="herd-list">
   {sortAnimals(animals,sortKey,direction).map(animal=>{
    const number=workNumber(animal.number);
    return <article className="herd-selection-row" key={animal.id}>
     <label className="herd-selection">
      <input type="checkbox" checked={shortlist.includes(animal.id)}
       aria-label={`Inclure ${animal.number} dans la pré-liste`}
       onChange={()=>onToggleAnimal(animal.id)}/>
     </label>
     <button type="button" className="herd-animal" onClick={()=>onAnimal(animal)}>
      <span>
       <b>{animal.number}</b>
       {number&&<small>N° de travail <strong>{number}</strong></small>}
       <small>{animal.race||'Race non renseignée'} · {ageMonths(animal.birth)??'—'} mois · {lots.find(lot=>lot.id===animal.lot)?.name||(animal.lot?'Lot indisponible':'Sans lot')} {animal.place||''}</small>
       <small>Entrée : {formatDate(animal.entryDate)} · {currentWeight(animal)??'—'} kg</small>
      </span>
      <PointageSummary animal={animal}/>
      <span className="europ-badge">EUROP estimé <b>{animal.europEstimate||'—'}</b></span>
      <span>
       <small>Provenance : {animal.originBreeder||'—'}</small>
       <small>Cheptel : {animal.originHerd||'—'}</small>
       <BioStatus animal={animal}/>
      </span>
     </button>
     {showShortlist&&<div className="herd-selection-actions">
      <button type="button" className="outline" onClick={()=>onAction('score',animal)}>Pointer</button>
      <button type="button" className="outline" onClick={()=>onAction('weight',animal)}>Peser</button>
     </div>}
    </article>;
   })}
  </div>
  {!animals.length&&<p className="empty">{showShortlist&&!shortlistCount?'La pré-liste est vide.':'Aucun bovin trouvé.'}</p>}
 </>;
}
