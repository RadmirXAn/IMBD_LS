var data_ls = "imbd_ls";
var data_edit = "imbd_edit";

function getStorageObject(){
	return JSON.parse( localStorage.getItem( data_ls ) ) || {};
}

function setStorageObject(value){
	localStorage.setItem(data_ls, JSON.stringify(value));
}

function getEditStorageObject(){
	return JSON.parse( localStorage.getItem( data_edit ) ) || {};
}

function setEditStorageObject(value){
	localStorage.setItem(data_edit, JSON.stringify(value));
}
//---
var communication = function(){
	var data = {};
	data.send = function(obj){
		chrome.runtime.sendMessage(obj);
		chrome.tabs.query({}, tabs => {
			tabs.forEach(tab => {
			chrome.tabs.sendMessage( tab.id, obj );
		  });
		});		
	};
	data.listen = function(callback){
		chrome.runtime.onMessage.addListener(callback);
	};
	return data;
}();

chrome.webNavigation.onReferenceFragmentUpdated.addListener(function(){
	communication.send({action:"updated",data:"test"});
});

communication.listen(action);

var actions = {
	getStorageDataForContent: getStorageDataForContent
};

function action(message){
	actions[message.action] ? actions[message.action](message.data) : false;
}

function getStorageDataForContent(data){
	communication.send({action:"showMarks",data:getStorageObject()});
}

//---Default 1
var data_first_strat = "imbd_first_start";
if(localStorage.getItem(data_first_strat)!=data_first_strat){
	localStorage.setItem(data_first_strat, data_first_strat);
	setStorageObject({
		ls053623886:{title:"Watched (Movies)",color:"#81FF82"},
		ls053626052:{title:"Watched (Series)",color:"#81FF82"},
		ls053625937:{title:"To watch (Movies)",color:"#FFFE76"},
		ls053627049:{title:"To watch (Series)",color:"#FFFE76"}
	});
}
//---Default 0