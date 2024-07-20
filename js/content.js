function splitCSV(csv){
	var e = '"';
	var s = ",";
	var result = [];
	var can_save = true;
	var start = 0;
	for(var i = 0; i<csv.length; i++){
		can_save = csv[i] == e ? !can_save : can_save;
		if(can_save && csv[i] == s){
			result.push( csv.substring( start, i ) );
			start = i + 1;
		}
	}
	if(can_save){
		result.push( csv.substring( start, csv.length ) );
	}
	return result;
}

function parseDataLS(text){
	var dataLS = [];
	var rows = text.split('\n');
	var keys = splitCSV( rows[0] );
	for(var i=1; i<rows.length; i++){
		var row = rows[i];
		if(row.length==0){
			continue;
		}
		var cols = splitCSV( row );
		var rowData = {};
		for(var j=0; j<cols.length; j++){
			rowData[keys[j]] = cols[j];
		}
		dataLS.push(rowData);
	}
	return dataLS;
}

function findDivParentAndColor(element, color){
	if(element.tagName=="DIV"){
		if(element.parentNode.className.indexOf("knownfor-title")!=-1){
			element.parentNode.style.backgroundColor = color;
		}else{
			if(element.className.indexOf("mediaviewer-image-info")==-1){
				element.style.backgroundColor = color;
			}
		}
	}else{
		findDivParentAndColor(element.parentNode, color);
	}
}

function drawColor(data, lsData){
	for(var i=0; i<lsData.length; i++){
		var url = lsData[i]['URL'];
		var title = url.match(/\/title\/tt[^\/]*.?/)[0];
		var elements = document.querySelectorAll("a[href^='"+title+"']");
		for(var j=0; j<elements.length; j++){
			var element = elements[j];
			if(element!=undefined && element.childElementCount==0){
				findDivParentAndColor(element,data.color);
			}			
		}
	}
}

function  getLS(data){

	// var xhr = new XMLHttpRequest();
	// xhr.open("POST","https://api.graphql.imdb.com/");
	// xhr.setRequestHeader('Accept', 'application/graphql+json, application/json');
	// xhr.setRequestHeader("Content-Type", "application/json");
	// xhr.onreadystatechange = function() {
		
	// 	if (this.readyState == 4 && this.status == 200) {
	// 		console.log([data.ls,this.status]);
	// 	  //drawColor(data,parseDataLS(this.responseText));
	// 	}
	// };

	// xhr.send("{\"query\":\"mutation StartListExport($listId: ID!) {\\n  createListExport(input: {listId: $listId}) {\\n    status {\\n      id\\n    }\\n  }\\n}\",\"operationName\":\"StartListExport\",\"variables\":{\"listId\":\""+data.ls+"\"}}");

	console.log(data.ls);

}

window.onload = function(){
	if(window.location.href.indexOf("https://www.imdb.com/name/nm")!=-1){
		communication.listen(listener);
		communication.send({action:"getStorageDataForContent"});
	}
}

var communication = function(){
	var data = {};
	data.send = function(obj){
		chrome.runtime.sendMessage(obj);		
	};
	data.listen = function(callback){
		chrome.runtime.onMessage.addListener(callback);
	};
	return data;
}();

var actions = {
	showMarks: showMarks,
	clearMark: clearMark
};

function listener(message,callback){
	actions[message.action] ? actions[message.action](message.data) : false;
}

function showMarks(data){
	for(key in data){
		data[key]["ls"] = key;
		getLS(data[key]);
	}
}

function clearMark(data){
	getLS(data);
}