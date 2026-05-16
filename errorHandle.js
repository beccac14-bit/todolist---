function errorHandle(res){
    const headers = {
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, Content-Length, X-Requested-With',
        'Access-Control-Allow-Origin': '*', 
        'Access-Control-Allow-Methods': 'PATCH, POST,GET ,OPTIONS ,DELETE',
        'Content-Type': 'application/json'
    };

    res.writeHead(400, headers); // headers 資料（如上）記得要附上
    res.write(JSON.stringify({
        "status": false,
        "message": "欄位未填寫正確，或無此 todo id （新 module 測試）"
        }));
    res.end();

};

module.exports = errorHandle; // 把這個函式匯出給其它 .js 使用


