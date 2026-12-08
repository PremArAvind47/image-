/**
 * 
 */

function searchInviteCodeAPI()
{
	$("#inputInviteCode").val()
	
	
	var url=$("#contextPath").val();
	var inviteURL = url+"/getInviteCodeData/"+$("#inputInviteCode").val()+"/a1l6F000008DnniQAC";//+$('.projectSfid').val()
	$.getJSON(inviteURL, function (data) {
		console.log("data:"+data)
		console.log("data:"+data.msg)
		$('#mesg_resp_invite').val(data.msg);
		$("#nextbtnDiv").hide();
		$("#cpdotp_div").show();
		if(data.country_code=="+91")
			{
				$("#otpInputColDiv_invite").show();
				$("#getEnquiry_search_btn").hide();
			}
		else
			{
				$("#getEnquiry_search_btn").show();
				$(".getEnquiry_btn").removeAttr("disabled");
			}
		$("#reset_btn_ColDiv").show();
		if(data.iscallEnquiry)
			{
				window.location.href = url+"/userinfo1/"+data.country_code+"/"+data.mobile_no+"/"+data.project_sfid+"/"+data.project_name+"/42/D/"+data.enquiry_source+"/"+data.invite_cp_sfid+"/"+data.invite_code;//+data.enquiry_source
			}
		else
			{
				alert(data.msg);
			}
		}).done(function() {
	});
}