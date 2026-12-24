const scenes={
  push:'Vegeta performing weighted dips',
  pull:'Vegeta pulling his chin above the bar',
  upper:'Vegeta curling two dumbbells',
  legs:'Vegeta performing a barbell back squat',
  climb:'Vegeta bouldering on an overhang',
  rest:'Vegeta resting at sunset'
};
export function artwork(session){
  const scene=session.scene||(session.away?'rest':({mon:'push',tue:'pull',thu:'upper',fri:'legs',sat:'climb'}[session.day]||'rest'));
  return {scene,src:'training/art/'+scene+'.webp',alt:scenes[scene]};
}
