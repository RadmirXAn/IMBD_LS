var	data;
var save;
var remove;
var ls;
var title;
var color;
var loaded = false;
var save_params;
var apply_params;

window.onload = function(){
	apply_params = document.getElementById("apply_params");
	apply_params.onclick = function(){
		var el = document.getElementById("open");
		el.onchange  = function(event) {
			var input = event.target;
			var reader = new FileReader();
			reader.onload = function(){
			  var text = reader.result;
			  setStorageObject(JSON.parse( reader.result ));
			};
			reader.readAsText(input.files[0]);
		}
		el.value = "";
		el.click();
	}
	
	save_params = document.getElementById("save_params");
	save_params.onclick = function(){
		var a = document.getElementById("a");
		var file = new Blob( [JSON.stringify(getStorageObject())], {type: 'text/plain'});
		a.href = URL.createObjectURL(file);
		a.download = 'Настройки.txt';
		a.click();
	};

	ls = document.getElementById("ls");
	ls.oninput = function() {
		updateInterface(ls.value);
	};
	
	
	title = document.getElementById("title");
	color = document.getElementById("color");
	save = document.getElementById("save");
	remove = document.getElementById("remove");
	
	save.onclick = function(){
		data = getStorageObject();
		data[ls.value] = {};
		data[ls.value]["title"] = title.value;
		data[ls.value]["color"] = color.value;
		setStorageObject(data);
		alert("Данные сохранены");
		communication.send({action:"getStorageDataForContent"});
		updateOptins();
		setEditStorageObject({});
	}
	
	remove.onclick = function(){
		data = getStorageObject();
		if(data[ls.value]!=undefined){
			communication.send({action:"clearMark",data:{ls:ls.value,title:data[ls.value]["title"],color:"initial"}});
		}
		delete data[ls.value];
		setStorageObject(data);
		alert("Данные удалены");
		communication.send({action:"getStorageDataForContent"});
		updateOptins();
		setEditStorageObject({});
	}
	
	loaded = true;
	updateOptins();
	communication.listen(listener);
}

var actions = {
	updateOptins: updateOptins,
};

function listener(message,callback){
	actions[message.action] ? actions[message.action](message.data) : false;
}

function updateOptins(){
	if(loaded){
		var eso = getEditStorageObject();
		var ls = eso["ls"];
		updateInterface(ls||"");
	}
}

function updateInterface(list){
	data = getStorageObject();
	check = data[list]!=undefined;
	ls.value = list;
	title.value = check ? data[list]["title"] : "";
	color.value = check ? data[list]["color"] : "#000000";
	save.value = check ? "Обновить" : "Добавить";
	remove.style.display = check ? "block" : "none";
}