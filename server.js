const http = require("http"); // commonJS 
const { v4: uuidv4 } = require('uuid'); // 載入 uuid 模組
const errorHandle = require('./errorHandle'); // 載入 module

const todos = [];

const requestListener = (req, res) => {
   
    const headers = {
        // 新增 CORS 資訊，且 Content-Type 改設定為 JSON 格式
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, Content-Length, X-Requested-With',
        'Access-Control-Allow-Origin': '*', 
        'Access-Control-Allow-Methods': 'PATCH, POST,GET ,OPTIONS ,DELETE',
        'Content-Type': 'application/json'
    };

    let body = "";
  
    req.on('data', (chunk) => {
        console.log(chunk);
        body+= chunk;
        
    })

    // 請求 GET
    if(req.url === "/todos" && req.method === 'GET'){ 
            res.writeHead(200, headers);
            // 顯示資料改成物件後，並以 JSON.stringify 將它變成 JSON 格式來作傳送
            res.write(JSON.stringify({
                "status": true,
                "data": todos
            }));
            res.end(); // 如果沒寫，網頁就會一直轉圈圈
    // 請求 POST
    } else if (req.url === "/todos" && req.method === "POST"){
        req.on('end', ()=>{
            // 假設：後端工程師和前端講好，使用者輸入的待辦事項傳送格式長成這樣：{ "title":"待辦" }
            // request body 傳送後，透過 req.on('end') 抓取
            // 並透過 JSON.parse(body).title 解析出來
            
            // 透過 try..catch 來去接住輸入資料不是完整 {} 物件的狀況，例如：輸入「{」，沒有 }
            try{
                // JSON.parse 要寫在 try 裡面，這樣解析「{」失敗，噴出的錯誤才會被 catch(error) 給接住
                // 如果沒有被接住（寫在 try 外面），那錯誤就會一直往上噴到伺服器端，整個伺服器就掛掉
                const title = JSON.parse(body).title;
                console.log(title);
                // 確保不是 "tit":"待辦", "qq":"待辦", " ":"待辦" 的狀況出現
                // 舉例：如果寫 {"tit":"待辦"}，
                // 那 title 就會出現 undefined，因為找不到對應 title 的屬性，也就抓不到裡面的值
                if(title !== undefined ){
                    const todo = { 
                        "title": title,
                        "id": uuidv4(),
                    }
                    console.log(todo);
                    todos.push(todo);
                    console.log(todos);
                    
                    // 回傳成功的資訊
                    res.writeHead(200, headers);
                    res.write(JSON.stringify({
                        "status": true,
                        "data": todos
                    }));
                    res.end();
                } else {
                    // 如果 title 為 undefined，則跑錯誤訊息
                    errorHandle(res)
                }  
            } catch(error) {
                // 回傳失敗的資訊
                errorHandle(res)
            }
            
        
    })

    }
    // 請求 DELETE - 刪除全部
     else if(req.url === "/todos" && req.method === "DELETE"){
        todos.length = 0;
        res.writeHead(200, headers);
        res.write(JSON.stringify({
                "status": true,
                "data": todos,
                "message": "陣列長度為 0 囉！"
            }));
        res.end(); 
    }
    // 請求 DELETE - 刪除指定待辦
    else if( req.url.startsWith("/todos/") && req.method === "DELETE"){
        const id = req.url.split("/").pop();
        const idIndex = todos.findIndex(todosObj => todosObj.id === id);
        if(idIndex !== -1){
            todos.splice(idIndex, 1);
            res.writeHead(200, headers);
            res.write(JSON.stringify({
                    "status": true,
                    "data": todos,
                }));
            res.end();
        } else {
            errorHandle(res);
        }
    } 
    // 請求 PATCH 編輯單筆待辦
    else if(req.url.startsWith("/todos/") && req.method === "PATCH"){
        // 接受 req.body 資料用
        req.on('end', () => {
            try{
                const newTitle = JSON.parse(body).title; //是否解析成功
                const id = req.url.split("/").pop();
                const idIndex = todos.findIndex(todosObj => todosObj.id === id);
                
                if( newTitle !== undefined && idIndex !== -1){
                    todos[idIndex].title = newTitle; // 修改對應 idIndex 待辦
                    res.writeHead(200, headers);
                    res.write(JSON.stringify({
                    "status": "success",
                    "data": todos,
                    }))
                    res.end();
                }else{
                    errorHandle(res);
                }
            }catch(error){
                errorHandle(res);
            }
        })
    } else if(req.url === "/" && req.method === "OPTIONS"){ 
        res.writeHead(200, headers);
        res.end();
    } else {
        res.writeHead(404, headers);
        res.write(JSON.stringify({
            "status": false,
            "message": "造訪路由不存在" // 如果是 404，沒有要傳送的 data，改成 message
        }));
        res.end();
    }
    
}
const server = http.createServer(requestListener); 
// 透過 requestListener 函式來去監聽使用者的行為
server.listen(process.env.PORT || 3005);
//  Port 設定為 3005，http://127.0.0.1:3005/