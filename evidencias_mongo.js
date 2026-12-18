// Comandos de los laboratorios 4.1-4.6 para MongoDB (SIN PROBAR en un servidor real).
// Ejecutar después de crea_BDventas.js:
//   docker exec -it practicaMongo mongosh -u Tu_Usuario -p Tu_Contraseña --authenticationDatabase admin /tmp/evidencias_mongo.js
// Toma una captura de cada bloque. La colección es Ventas (mayúscula inicial), como en crea_BDventas.js.
use("BDventas");
const V = db.Ventas;
const s = (t) => print("\n=== " + t + " ===");
s("Versión"); print(db.version());
s("4.1 executionStats por cliente (sin índice)");
let e = V.find({idcliente:101}).explain("executionStats").executionStats;
printjson({tiempo_ms:e.executionTimeMillis, examinados:e.totalDocsExamined, devueltos:e.nReturned, claves:e.totalKeysExamined});
s("4.1 opcounters / conexiones / tamaño");
printjson(db.serverStatus().opcounters); printjson(db.serverStatus().connections); printjson(db.stats());
s("4.2 consulta estado+cliente sin índice");
e = V.find({estado:"Pagada", idcliente:101}).explain("executionStats").executionStats;
printjson({tiempo_ms:e.executionTimeMillis, examinados:e.totalDocsExamined, devueltos:e.nReturned});
s("4.2 rango de fecha con proyección");
e = V.find({fecha_venta:{$gte:new Date("2025-03-10"), $lt:new Date("2025-03-11")}}, {idcliente:1, importe:1, _id:0}).explain("executionStats").executionStats;
printjson({tiempo_ms:e.executionTimeMillis, examinados:e.totalDocsExamined, devueltos:e.nReturned});
s("4.3 crear índices");
print(V.createIndex({idcliente:1})); print(V.createIndex({estado:1, fecha_venta:-1}));
s("4.3 / 4.4 repetir executionStats");
e = V.find({idcliente:101}).explain("executionStats").executionStats;
printjson({tiempo_ms:e.executionTimeMillis, examinados:e.totalDocsExamined, claves:e.totalKeysExamined, devueltos:e.nReturned});
e = V.find({estado:"Pagada"}).sort({fecha_venta:-1}).explain("executionStats").executionStats;
printjson({tiempo_ms:e.executionTimeMillis, examinados:e.totalDocsExamined, claves:e.totalKeysExamined, devueltos:e.nReturned});
s("4.4 agregación: top 10 clientes por importe pagado");
printjson(V.aggregate([{$match:{estado:"Pagada"}},{$group:{_id:"$idcliente",totalVentas:{$sum:"$importe"},operaciones:{$sum:1}}},{$sort:{totalVentas:-1}},{$limit:10}]).toArray());
s("4.3 mantenimiento de índices"); printjson(V.getIndexes()); printjson(V.aggregate([{$indexStats:{}}]).toArray());
s("4.5 $inc atómico"); const antes = V.findOne({_id:1}).importe;
V.updateOne({_id:1},{$inc:{importe:100}}); print("antes:", antes, "después:", V.findOne({_id:1}).importe);
s("4.6 validate y currentOp"); printjson(db.runCommand({validate:"Ventas"})); printjson(db.currentOp({active:true}).inprog.length);
