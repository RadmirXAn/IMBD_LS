let ExportDetailEdges;

function splitCSV(csv) {
	var e = '"';
	var s = ",";
	var result = [];
	var can_save = true;
	var start = 0;
	for (var i = 0; i < csv.length; i++) {
		can_save = csv[i] == e ? !can_save : can_save;
		if (can_save && csv[i] == s) {
			result.push(csv.substring(start, i));
			start = i + 1;
		}
	}
	if (can_save) {
		result.push(csv.substring(start, csv.length));
	}
	return result;
}

function parseDataLS(text) {
	var dataLS = [];
	var rows = text.split('\n');
	var keys = splitCSV(rows[0]);
	for (var i = 1; i < rows.length; i++) {
		var row = rows[i];
		if (row.length == 0) {
			continue;
		}
		var cols = splitCSV(row);
		var rowData = {};
		for (var j = 0; j < cols.length; j++) {
			rowData[keys[j]] = cols[j];
		}
		dataLS.push(rowData);
	}
	return dataLS;
}

function markColor(element, color) {
	element.style.backgroundColor = color;
}

function markByClassName(className, element, color){
	if(element == null){
		alert(`Не найден элемент: ${className}`);
		return false;
	}

	if(element.className.indexOf(className) == -1){
		return false;
	}

	if(markByClassName(className, element.parentElement, color)==false){
		markColor(element, color);
		return true;
	}

	return true;
}

function checkAndMarkColor(element, color){

	let className = "";

	//Known for
	className = "ipc-primary-image-list-card";
	if(element.className.indexOf(className) != -1){
		markByClassName(className, element, color);
		return;
	}

	//Actress
	className = "ipc-metadata-list-summary-item";
	if(element.className.indexOf(className) != -1){
		markByClassName(className, element, color);
		return;
	}

	//Recently viewed
	className = "ipc-poster-card";
	if(element.className.indexOf("ipc-poster-card") != -1){
		markByClassName(className, element, color);
		return;
	}

}

function drawColor(data, lsData) {
	for (var i = 0; i < lsData.length; i++) {
		var url = lsData[i]['URL'];
		var title = url.match(/\/title\/tt[^\/]*.?/)[0];
		var elements = document.querySelectorAll("a[href^='" + title + "']");
		for (var j = 0; j < elements.length; j++) {
			var element = elements[j];
			if (element != undefined) {
				checkAndMarkColor(element, data.color);
			}
		}
	}
}

function getLS(data) {
	let findDataLS = false;

	for (key in ExportDetailEdges) {
		let ExportDetailEdge = ExportDetailEdges[key];
		let status = ExportDetailEdge.node.status.id;
		if (status == "READY") {
			let metadata = ExportDetailEdge.node.listExportMetadata;
			if (metadata.id == data.ls) {
				findDataLS = true;
				let resultUrl = ExportDetailEdge.node.resultUrl;
				var xhr = new XMLHttpRequest();
				xhr.open("GET", resultUrl);
				xhr.onreadystatechange = function () {
					if (this.readyState == 4 && this.status == 200) {
						drawColor(data, parseDataLS(this.responseText));
					}
				};
				xhr.send();
				break;
			}
		}
	}

	if(findDataLS==false){
		startExport(data.ls);
	}
}

//---
let exportOnProgress = [];

async function startExport(ls) {

	if(exportOnProgress[ls] == true){
		return;
	}

	console.log(`Exporting: ${ls}`);

	exportOnProgress[ls] = true;

const apiUrl = "https://api.graphql.imdb.com/";

const response = await fetch(apiUrl, {
	mode: "cors",
	method: "POST",
	credentials: "include",
	headers: {
		"content-type": "application/json",
		"Accept": "application/graphql+json, application/json",
		"x-imdb-client-name": "imdb-web-next-localized",
		"x-imdb-user-language": "en-US",
		"x-imdb-user-country": "US",
		"x-imdb-consent-info": "eyJhZ2VTaWduYWwiOiJBRFVMVCIsImRpc2FibGVJQkEiOmZhbHNlLCJkaXNhYmxlUDEzbiI6ZmFsc2UsImlzR2RwciI6ZmFsc2V9"
	},
	body: JSON.stringify({
		query: "mutation StartListExport($listId: ID!) {\n  createListExport(input: {listId: $listId}) {\n    status {\n      id\n    }\n  }\n}",
		operationName: "StartListExport",
		variables: { listId: ls }
	}),
	referrer: "https://www.imdb.com/"
});

const result = await response.text();
}
//---

var communication = function () {
	var data = {};
	data.send = function (obj) {
		chrome.runtime.sendMessage(obj);
	};
	data.listen = function (callback) {
		chrome.runtime.onMessage.addListener(callback);
	};
	return data;
}();

var actions = {
	showMarks: showMarks,
	cleashowMarksrMark: clearMark
};

function listener(message, callback) {
	actions[message.action] ? actions[message.action](message.data) : false;
}

function showMarks(data) {
	for (key in data) {
		data[key]["ls"] = key;
		getLS(data[key]);
	}
}

function clearMark(data) {
	getLS(data);
}

async function parseExports() {
	const source = await fetch("https://www.imdb.com/exports/", { "method": "GET" });
	const text = await source.text();

	var parser = new DOMParser();
	const xmlDoc = parser.parseFromString(text, "text/html");
	const source_element = xmlDoc.getElementById("__NEXT_DATA__");

	ExportDetailEdges = JSON.parse(source_element.innerText).props.pageProps.mainColumnData.getExports.edges;

	if (document.readyState == "complete") {
		init();
	}
}

function init() {
	if (ExportDetailEdges == null) {
		return;
	}
	communication.listen(listener);
	communication.send({ action: "getStorageDataForContent" });
}

parseExports();
window.onload = init;
const observer = new MutationObserver(init);
const config = { attributes: true, childList: true, subtree: true };
observer.observe(document.body, config);
