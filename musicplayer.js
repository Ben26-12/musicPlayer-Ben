/**
 * 1. render songs
 * 2. scroll top
 * 3. play/pause/ seek
 * 4. cd rotate
 * 5. next / prev
 * 6. random
 * 7. next / repeat when ended
 * 8. active song
 * 9. scroll active song into view
 * 10. playsong when click
 * 11, add-on: hạn chế lặp lại nhiều lần 1 bài 1:12:00 khi play random 
 */


const $ = document.querySelector.bind(document)
const $$ = document.querySelectorAll.bind(document)
var playlist = $(".playlist")
var cd = $(".cd")
var cdWidth = cd.offsetWidth
var heading = $("header h2")
var cdThumb = $(".cd-thumb")
var audio = $("audio")
var player = $(".player")
var playBtn = $(".btn.btn-toggle-play")
var progress = $("#progress")
var nextBtn = $(".btn.btn-next")
var prevBtn = $(".btn.btn-prev")
var playRandomBtn = $(".btn.btn-random")
var playAgainBtn = $(".btn.btn-repeat")
var LOCAL_STORAGE_SETTING = "Player Setting"

const app = {
    currentIndex: 0,
    songs: [
            {
                name: "Cry - Cigarettes After Sex",
                singer: "CAS",
                image: './images/CAS_image.png',
                path: './Audios/Cry - Cigarettes After Sex.mp3'
            },
            {
                name: "Cry - Apocalypse",
                singer: "CAS",
                image: './images/CAS_image.png',
                path: './Audios/Apocalypse - Cigarettes After Sex (mp3cut.net).mp3'
            },
            {
                name: "Blue",
                singer: "Yung Kai",
                image: './images/YngKai.png',
                path: './Audios/yung kai - blue (official music video).mp3'
            },
            {
                name: "The Night We Met",
                singer: "Lord Huron",
                image: './images/Lord-huron.png',
                path: './Audios/Lord Huron - The Night We Met (Official Audio).mp3'
            },
            {
                name: "Suffocation",
                singer: "Crystal Castles",
                image: './images/Suffocation.jpeg',
                path: './Audios/justlegendsz_7382287272814578950.mp3'
            },
            {
                name: "Night Call",
                singer: "Kavinsky",
                image: './images/Drive.png',
                path: './Audios/end_ofrheia_7269745807350336774.mp3'
            },
            {
                name: "Blue",
                singer: "Yung Kai",
                image: './images/YngKai.png',
                path: './Audios/yung kai - blue (official music video).mp3'
            },
            {
                name: "The Night We Met",
                singer: "Lord Huron",
                image: './images/Lord-huron.png',
                path: './Audios/Lord Huron - The Night We Met (Official Audio).mp3'
            }
    ],
    //get từ local về các config trước đó, nếu không có thì {}
    config: JSON.parse(localStorage.getItem(LOCAL_STORAGE_SETTING)) || {},
    // hàm set trạng thái, gọi khi mà click nút ramdom/repeat
    //sẽ cập nhập true/false lên local
    setConfig: function(myKey, myValue) {
        this.config[myKey] = myValue
        localStorage.setItem(LOCAL_STORAGE_SETTING, JSON.stringify(this.config))
    },
    //hàm get trạng thái trước đó về, và thực hiện active nút lên
    //gọi ngay khi khởi động lại 
    getConfig: function() {
        this.isRandom = this.config.isRandom 
        this.isRepeat = this.config.isRepeat
        playRandomBtn.classList.toggle("active", app.isRandom)
        playAgainBtn.classList.toggle("active", app.isRepeat)
    },
    isRepeat: false, 
    isRandom: false,
    //hàm xử lí các event click
    eventHandler: function () {      
        // Xử lý phóng to / thu nhỏ CD  
        document.onscroll = function () {
            const scrollTop = window.scrollY || document.documentElement.scrollTop
            const cdNewWidth = cdWidth - scrollTop
            cd.style.width = cdNewWidth + "px"
            cd.style.opacity = cdNewWidth / cdWidth
        };
        //xử lí nút play 
        playBtn.onclick = function() {
            if(audio.paused) {             
                audio.play()
            } else {
                audio.pause()
            }
        }
        //trạng thái đang chạy nhạc (đổi nút play và chạy spin)
        audio.onplay = function () {
            player.classList.add("playing")
            cdThumbAnimation.play()
        }
        //trạng thái đang dừng nhạc (đổi nút play và dừng spin)
        audio.onpause = function () {
            player.classList.remove("playing") 
            cdThumbAnimation.pause()
        }
        //theo dõi tiến trình phát nhạc
        audio.ontimeupdate = function () {
            if(audio.duration) {
                progressPercent = Math.floor(audio.currentTime / audio.duration * 100)
                progress.value = progressPercent
            }
            //đoạn này nếu khong if thì value sẽ tự động bị set 50%, vì
            //duration giá trị ban đầu là NaN
        }
        //chức năng tua
        progress.oninput = function () {
            const seekTime = progress.value * audio.duration / 100
            audio.currentTime = seekTime
        }
        //xử lí spinning cd thumb
        const cdThumbAnimation = cdThumb.animate([
            {
                transform: "rotate(360deg)"
            }
        ], {
            duration: 10000,
            iterations: "Infinity",
            easing: "linear"
        })
        //mặc định khi vào spin dừng 
        cdThumbAnimation.pause()
        //Xử lí nút prev/ next 
        nextBtn.onclick = function () {
            if(!app.isRandom) {
                app.nextSong()
            } else {
                app.playRandom()
            }
            app.loadCurrentSong()
            app.renderHTML()
            app.ActiveScrollToView()
            audio.play()
        }
        prevBtn.onclick = function () {
            if(app.isRandom) {
                app.playRandom()
            } else {
                app.prevSong()
            }
            app.loadCurrentSong()
            app.renderHTML()
            app.ActiveScrollToView()
            audio.play()
        }
        //xử lí nút random: kích hoạt
        playRandomBtn.onclick = function () {
            app.isRandom = !app.isRandom
            app.setConfig("isRandom", app.isRandom)
            playRandomBtn.classList.toggle("active", app.isRandom)
        }
        //xử lí playAgain button 
        playAgainBtn.onclick = function () {
            app.isRepeat = !app.isRepeat
            app.setConfig("isRepeat", app.isRepeat)
            playAgainBtn.classList.toggle("active", app.isRepeat)
        }
        //lắng nghe audio khi ended //check mọi TH
        audio.onended = function () {
            if(app.isRandom) {
                app.playRandom()
            } else if (app.isRepeat) {
                audio.play()
            } else {
                app.nextSong()
            }
            app.loadCurrentSong()
            app.renderHTML()
            app.ActiveScrollToView()
            audio.play()
        }
        //Xử lí chuyển bài khi click song
        playlist.onclick = function(e) {
            var songNode = e.target.closest(".song:not(.active)") 
            var optionNode = e.target.closest(".option")
            if(songNode && !optionNode) {
                var activeSong = $(".song.active")
                activeSong.classList.remove("active")
                app.currentIndex = songNode.dataset.index 
                app.loadCurrentSong()
                songNode.classList.add("active")
                audio.play()
            }
        }
    },
    //hàm scroll active songs into view 
    ActiveScrollToView: function () {
        setTimeout(() => {
            var aciveSong = $(".song.active")
            aciveSong.scrollIntoView({
                behavior: 'smooth',
                block: 'end'
            })
        }, 300);
    },
    //hàm nextSong
    nextSong: function() {
        this.currentIndex++
        if(this.currentIndex >= app.songs.length) {
            app.currentIndex = 0
        }
    },
    //hàm prevSong
    prevSong: function() {
        app.currentIndex--
        if(app.currentIndex < 0 ) {
            app.currentIndex = app.songs.length - 1
        }
    },
    //hàm play random song nếu được kích hoạt 
    playRandom: function() {
        var newIndex 
        do{
            newIndex = Math.floor(Math.random() * this.songs.length)
        }
        while(newIndex === this.currentIndex)
        this.currentIndex = newIndex
    },
    //hàm lấy song mặc định
    getCurrentsong: function() {
        return this.songs[this.currentIndex]
    },
    //render song mặc định ở thumb main
    loadCurrentSong: function () {
        heading.innerText = this.getCurrentsong().name
        cdThumb.style.backgroundImage = `url(${this.getCurrentsong().image})`
        audio.src = `${this.getCurrentsong().path}`
    },
    //hàm render
    renderHTML: function () {
       var htmls = this.songs.map((song, index) => {
            return `
                <div data-index = ${index} class="song ${index === this.currentIndex ? 'active' : ''}">
                    <div class="thumb" style="background-image: url(${song.image})">
                    </div>
                    <div class="body">
                        <h3 class="title">${song.name}</h3>
                        <p class="author">${song.singer}</p>
                    </div>
                    <div class="option">
                        <i class="fas fa-ellipsis-h"></i>
                    </div>
                </div>  
            `
        }).join("")
        playlist.innerHTML = htmls
    },
    start: function() {
        this.getConfig()
        this.eventHandler()
        this.loadCurrentSong()
        this.renderHTML()
    }     
}

app.start()