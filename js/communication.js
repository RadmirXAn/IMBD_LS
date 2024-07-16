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
