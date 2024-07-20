var container;
var params;
var instruction;
var update;

function createElement(data){
	var ls = document.createElement("div");
	ls.className = "ls";
	var title = document.createElement("span");
	title.className = "title";
	title.innerText = data.title;
	ls.appendChild(title);
	var color = document.createElement("span");
	color.className = "color";
	color.style.backgroundColor = data.color;
	color.onclick = function(){
		if (chrome.runtime.openOptionsPage) {
			chrome.runtime.openOptionsPage();
		} else {
			window.open(chrome.runtime.getURL('options.html'));
		}
		setEditStorageObject({"ls":data.ls});
		communication.send({action:"updateOptins"});
	}	
	ls.appendChild(color);
	container.appendChild(ls);
}

window.onload = function(){
	params = document.getElementById("params");
	params.onclick = function(){
	  if (chrome.runtime.openOptionsPage) {
		chrome.runtime.openOptionsPage();
	  } else {
		window.open(chrome.runtime.getURL('options.html'));
	  }
	};
	instruction = document.getElementById("instruction");
	instruction.onclick = function(){
		chrome.tabs.create({'url': chrome.extension.getURL('instruction.html')}, function(tab) {});
	}
	update = document.getElementById("update");
	update.onclick = function(){
		updateExportLists();
		//window.close();
	}
	container = document.getElementById("container");
	createMarks(getStorageObject());
}

function updateExportList(ls){

	var xhr = new XMLHttpRequest();
	xhr.open("POST","https://api.graphql.imdb.com/");
	xhr.setRequestHeader('Accept', 'application/graphql+json, application/json');
	xhr.setRequestHeader("Content-Type", "application/json");
	xhr.onreadystatechange = function() {
		
		if (this.readyState == 4 && this.status == 200) {
			console.log([ls,this.status]);
		}
	};

	xhr.send("{\"query\":\"mutation StartListExport($listId: ID!) {\\n  createListExport(input: {listId: $listId}) {\\n    status {\\n      id\\n    }\\n  }\\n}\",\"operationName\":\"StartListExport\",\"variables\":{\"listId\":\""+ls+"\"}}");

}

function updateExportLists(){
	var data = getStorageObject();
	for(ls in data){
		updateExportList(ls);
	}
}

function createMarks(data){
	container.innerHTML = "";
	for(key in data){
		data[key]["ls"] = key;
		createElement(data[key]);
	}
}