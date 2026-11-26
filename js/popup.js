var container;
var params;
var instruction;
var update;

function createElement(data) {
	var ls = document.createElement("div");
	ls.className = "ls";
	var title = document.createElement("span");
	title.className = "title";
	title.innerText = data.title;
	ls.appendChild(title);
	var color = document.createElement("span");
	color.className = "color";
	color.style.backgroundColor = data.color;
	color.onclick = function () {
		if (chrome.runtime.openOptionsPage) {
			chrome.runtime.openOptionsPage();
		} else {
			window.open(chrome.runtime.getURL('options.html'));
		}
		setEditStorageObject({ "ls": data.ls });
		communication.send({ action: "updateOptins" });
	}
	ls.appendChild(color);
	container.appendChild(ls);
}

window.onload = function () {
	params = document.getElementById("params");
	params.onclick = function () {
		if (chrome.runtime.openOptionsPage) {
			chrome.runtime.openOptionsPage();
		} else {
			window.open(chrome.runtime.getURL('options.html'));
		}
	};
	instruction = document.getElementById("instruction");
	instruction.onclick = function () {
		window.open(chrome.extension.getURL('instruction.html'), '_blank').focus();
	}
	update = document.getElementById("update");
	update.onclick = function () {
		updateExportLists();
	}
	container = document.getElementById("container");
	createMarks(getStorageObject());
}

//---
async function updateExportList(ls, callback) {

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

	callback();
}
//---

function exportListUpdated() {
	chrome.tabs.create({ 'url': 'https://www.imdb.com/exports/' }, function (tab) { });
	window.close();
}

function updateExportLists() {
	let counter = 1;

	let callback = () => {
		counter--;
		if (counter > 0) {
			return;
		}
		exportListUpdated();
	}

	let data = getStorageObject();

	for (ls in data) {
		counter++;
		updateExportList(ls, callback.bind(this));
	}

	callback();
}

function createMarks(data) {
	container.innerHTML = "";
	for (key in data) {
		data[key]["ls"] = key;
		createElement(data[key]);
	}
}