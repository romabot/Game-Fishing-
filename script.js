var cvs = document.getElementById("canvas");
var ctx = cvs.getContext("2d");
var Total = 0;
var time = 12000;


var bg = new Image();
var fish1 = new Image();
var fish2 = new Image();
var fish3 = new Image();
var fish4 = new Image();
var fish5 = new Image();
var fish6 = new Image();
var hook = new Image();

bg.src = "background.jpg"
fish1.src = "fish.png";
fish2.src = "fish2.png";
fish3.src = "nemo.png";
fish4.src = "shark.png";
fish5.src = "goldfish.png";
fish6.src = "squid.png";
hook.src = "hook.png";

var Fish1 = {
  img: fish1,
  direction: 1,
  bonus: 20,
  speed: 2,
  PosX: 0,
  PosY: 0,
  width: 90,
  height: 60
};

var Fish2 = {
  img: fish2,
  direction: -1,
  bonus: 10,
  speed: 1,
  PosX: 0,
  PosY: 0,
  width: 90,
  height: 60
};

var Fish3 = {
  img: fish3,
  direction: -1,
  bonus: -30,
  speed: 3,
  PosX: 0,
  PosY: 0,
  width: 90,
  height: 60
};

var Fish4 = {
  img: fish4,
  direction: 1,
  bonus: -50,
  speed: 3,
  PosX: 0,
  PosY: 0,
  width: 280,
  height: 190
};

var Fish5 = {
  img: fish5,
  direction: -1,
  bonus: 50,
  speed: 4,
  PosX: 0,
  PosY: 0,
  width: 90,
  height: 60
};

var Fish6 = {
  img: fish6,
  direction: 1,
  bonus: 40,
  speed: 3,
  PosX: 0,
  PosY: 0,
  width: 450,
  height: 150
};

window.onload = function() {
  setInterval(End, 10);
}
 
function End() {
  if (time != 0) {
    time -= 1;
  }
}

var fishArray = [Fish1, Fish2, Fish3, Fish4, Fish5, Fish6];
var f = new Array(4);

function Add() {
  for (let i = 0; i < 4; i++) {
    if (f[i] == undefined) {
      let k = Math.floor(Math.random() * 60) % 6;
      if ( fishArray[k].direction == -1) {
        fishArray[k].PosX = 1400;
      }
      else {
        fishArray[k].PosX = 200;
      }
      fishArray[k].PosY = 270 + (i % 4)*100;
      if (k == 3 || k == 5) {
        fishArray[k].PosY -= 30;
      }
      f[i] = fishArray[k];
    }
  }
}


var hh = 300;

document.addEventListener('keydown', move); 
function move() {
  if (event.code == 'KeyZ' && hh < 675) {
    hh += 5;
  }
  else if (event.code == 'KeyW' && hh >= 280) {
    hh -= 5;
  }
}


function draw() {
  ctx.drawImage(bg, 0, 0, 1700, 740);
  if (time > 0) {
    Add();
  } 
  for (let i = 0; i < 4; i++) {
    ctx.drawImage(f[i].img, f[i].PosX , f[i].PosY, f[i].width, f[i].height);
  }
  ctx.drawImage(hook, 650, hh, 30, 30);

  for (let i = 0; i < 4; i++) {
    f[i].PosX += f[i].speed * f[i].direction;
  }
  
  for (let i = 0; i < 4; i++) {
    if (f[i].direction == 1) {
      if (f[i].PosY < hh && hh < (f[i].PosY + f[i].height - 20) && (f[i].PosX + f[i].width - 40) < 650 && 650 < (f[i].PosX + f[i].width + 20)) {
        f[i].PosX = 2000;
        Total += f[i].bonus;
      }
    }
    else if (f[i].direction == -1) {
      if (f[i].PosY < hh && hh < (f[i].PosY + f[i].height - 20) && (f[i].PosX - 20) < 650 && 650 < f[i].PosX) {
        f[i].PosX = -1000;
        Total += f[i].bonus;
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    if (f[i].PosX < -100 || f[i].PosX > 1600) {
      f[i] = undefined;
    }
  }
  ctx.fillStyle = "#000";
  ctx.font = "24px Verdana";
  ctx.fillText("Score: " + Total, 50, 50);
  ctx.fillText("Time: " + time/100 + " " + "sec", 50, 75);
  requestAnimationFrame(draw);
}

id_start.onclick = draw;
