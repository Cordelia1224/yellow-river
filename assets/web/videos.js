'use strict';
const players=[...document.querySelectorAll('video')];
for(const current of players){
  current.addEventListener('play',()=>{
    for(const other of players)if(other!==current)other.pause();
  });
}
addEventListener('pagehide',()=>{for(const player of players)player.pause();});
