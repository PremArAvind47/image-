$.ajaxSetup({
    statusCode: {
        401: function(){
          location.reload();
        }
    }
});
var pageContext = $("#contextPath").val()+'/'; 
var flag = true;

var channelPartnerArray=[];
var channelPartners = [];
var enqArray=[];

var fosArray=[];
var fos = [];

var togglecodeSelection = "";
$(document).ready(function(){
	//
	if($("#enquirysource_invite").val()!=null && $("#enquirysource_invite").val().length>3)
		{
			$("#walkInSource").attr("disabled","disabled");
			$("#walkInSource").val($("#enquirysource_invite").val());
			onSelectWalkinSrcReferralInviteCode(event,$("#enquirysource_invite").val());
			$('#isReferredByChannelPartnerRadioO').parent().remove(); 
			
			$('#channelPartnerSfid').val($("#cpsfid_invite").val());
			$('#channelPartnerId').val(11111);
			$('#channelPartnerName').val($("#cpname_invite").val());
			$('#channelPartnerNameSearch').val($("#cpname_invite").val());
			
			//getChannelPartners(event,)
		
		}
	
	$("#otherChannelPartnerMobileNo").attr("maxlength","11");
	//debugger
	$(document).on('focus', '.autocomplete-off:input', function(){
	        $( this ).attr( 'autocomplete', 'nope' );
	});
	onPageLoad();
	
   // $('#mainPageLoad').hide();
	$("#enquiryRequestBasicInfoForm").find("input,select,textarea").attr("tabIndex","-1");
	 $(this).scrollTop(0);
	 //Call Typology List
	 loadTypologyList();
});
function onPageLoad(){
	$(".referred_by_name").hide();
	//debugger	
		var projectName=$('#projectName').val();
	    if(projectName!=""){
	    	$("#projectTitle").html(projectName);
	    }
	    
	var hasParam=$('#hasParam').val();
	if(hasParam==="true"){
	    var enquiryType=$("#hiddenEnquiryType").val();
	    $("#isReferredByChannelPartnerRadio"+enquiryType).trigger("click");
	    /*isReferredChanged(enquiryType);*/
	    hideEnquirySourceByEnquiryType(enquiryType,null);
	}
    //debugger
    
    var projectSfid=$('.projectSfid').val();
    if(projectSfid==""){
    	$('.projectSfid').val("a1l6F000002dTpoQAE");/*val("a20O0000002agRG");*/
    }
    debugger;
    var countryCode=$('#countryCode').val();
    if(countryCode==""){
    	$('#countryCode').val("+91");
    }
    
    var mobileNo=$('#hiddenMobileNo').val();
    if(mobileNo!=""){
      $("#mobileNo").val(mobileNo);
      /*getExistingInfo();*/
      getExistingInfoByMobileAndProject();
      $("#contactDiv").addClass('disableCol');
    }else{
      $("#contactDiv").removeClass('disableCol');
    }  
    fetchChannelPartners();
}

function fetchChannelPartners(){
	var url=$("#contextPath").val();
	$.get(url+"/getChannelPartners",function(data){				 
	}).done(function(data){
		// added for redco changes
			nonRedcoChannelPartner = data.objectMap.channelPartnerList || [];
			redcoChannelPartner = data.objectMap.redcoChannelPartnerList || [];
			// added by redco changes

			console.log("List of the channel partners Start");
			console.log(channelPartners);
			console.log("List of the channel partners End");
	});

}
function getExistingInfoByMobileAndProject(){
	//debugger
	var mobileNo=$("#mobileNo").val();
	var project=$('.projectSfid').val();
//	if(mobileNo.length==10 && project!=""){
	if(project!=""){
		debugger;
		var countryCode=$('#countryCode').val();
		/*var url=$("#contextPath").val();*/
		//Change By Satheesh Kyatham
		//var resp=fetchData("getExistingRecords/"+countryCode+mobileNo+"/"+project,null,"GET");
		//var resp=fetchData("getExistingRecords/"+countryCode+"/"+mobileNo+"/"+project,null,"GET");
		
		// Added by A for Mobile Invite Code
		var inviteCode = '000000';		
		if (mobileNo.startsWith("INVITECODE_")) {
			inviteCode = mobileNo.replace("INVITECODE_", "");
			mobileNo = "ABCD000323";
		} else {
			mobileNo = $("#mobileNo").val();
			inviteCode = '000000';
		}
		// END Added by A for Mobile Invite Code
		
		//var inviteCode = '000000';
		var resp = fetchData("getExistingRecords/" + countryCode + "/"+ mobileNo + "/" + project + "/" + inviteCode, null, "GET");
		//debugger
		populateEnquiryAndContact(resp);
	}
}
function populateEnquiryAndContact(resp){
	//debugger
	var enquiryList=resp.objectMap.enquiryList;
	var contact=resp.objectMap.contact;
	var sapCodeExist = resp.objectMap.sapCodeExists || null;
	var countryCodeToName = {
			'+93': 'Afghanistan',
			'+355': 'Albania',
			'+213': 'Algeria',
			'+1340': 'Amer.Virgin Is.',
			'+376': 'Andorra',
			'+244': 'Angola',
			'+1264': 'Anguilla',
			'+672': 'Antarctica',
			'+1268': 'Antigua/Barbuda',
			'+54': 'Argentina',
			'+374': 'Armenia',
			'+297': 'Aruba',
			'+61': 'Australia',
			'+43': 'Austria',
			'+994': 'Azerbaijan',
			'+1242': 'Bahamas',
			'+973': 'Bahrain',
			'+880': 'Bangladesh',
			'+1246': 'Barbados',
			'+375': 'Belarus',
			'+32': 'Belgium',
			'+501': 'Belize',
			'+229': 'Benin',
			'+1441': 'Bermuda',
			'+975': 'Bhutan',
			'+591': 'Bolivia',
			'+387': 'Bosnia and Herzegovina',
			'+387': 'BosniaHerz.',
			'+267': 'Botswana',
			'+47': 'Bouvet Islands',
			'+55': 'Brazil',
			'+246': 'Brit.Ind.Oc.Ter',
			'+1284': 'Brit.Virgin Is.',
			'+673': 'Brunei Daruss.',
			'+359': 'Bulgaria',
			'+226': 'Burkina Faso',
			'+95': 'Burma',
			'+257': 'Burundi',
			'+855': 'Cambodia',
			'+237': 'Cameroon',
			'+1': 'Canada',
			'+238': 'Cape Verde',
			'+1868': 'Caribbean Nations',
			'+1345': 'Cayman Islands',
			'+235': 'Chad',
			'+56': 'Chile',
			'+86': 'China',
			'+57': 'Colombia',
			'+269': 'Comoros',
			'+682': 'Cook Islands',
			'+506': 'Costa Rica',
			'+225': 'Cote d\'Ivoire',
			'+385': 'Croatia',
			'+53': 'Cuba',
			'+357': 'Cyprus',
			'+420': 'Czech Republic',
			'+243': 'Dem. Rep. Congo',
			'+45': 'Denmark',
			'+253': 'Djibouti',
			'+1767': 'Dominica',
			'+1809': 'Dominican Republic',
			'+670': 'East Timor',
			'+593': 'Ecuador',
			'+20': 'Egypt',
			'+503': 'El Salvador',
			'+240': 'Equatorial Guinea',
			'+291': 'Eritrea',
			'+372': 'Estonia',
			'+251': 'Ethiopia',
			'+500': 'Falkland Islnds',
			'+298': 'Faroe Islands',
			'+691': 'Federated States of Micronesia',
			'+679': 'Fiji',
			'+358': 'Finland',
			'+33': 'France',
			'+594': 'French Guayana',
			'+689': 'French Polynesia',
			'+241': 'Gabon',
			'+220': 'Gambia',
			'+995': 'Georgia',
			'+49': 'Germany',
			'+233': 'Ghana',
			'+350': 'Gibraltar',
			'+30': 'Greece',
			'+299': 'Greenland',
			'+1473': 'Grenada',
			'+590': 'Guadeloupe',
			'+1671': 'Guam',
			'+502': 'Guatemala',
			'+224': 'Guinea',
			'+245': 'GuineaBissau',
			'+592': 'Guyana',
			'+509': 'Haiti',
			'+672': 'Heard/McDon.Isl',
			'+504': 'Honduras',
			'+852': 'Hong Kong',
			'+36': 'Hungary',
			'+354': 'Iceland',
			'+91': 'India',
			'+62': 'Indonesia',
			'+98': 'Iran',
			'+964': 'Iraq',
			'+353': 'Ireland',
			'+972': 'Israel',
			'+39': 'Italy',
			'+1876': 'Jamaica',
			'+81': 'Japan',
			'+962': 'Jordan',
			'+7': 'Kazakhstan',
			'+254': 'Kenya',
			'+686': 'Kiribati',
			'+82': 'Korea',
			'+965': 'Kuwait',
			'+996': 'Kyrgyzstan',
			'+856': 'Laos',
			'+371': 'Latvia',
			'+961': 'Lebanon',
			'+266': 'Lesotho',
			'+231': 'Liberia',
			'+218': 'Libya',
			'+423': 'Liechtenstein',
			'+370': 'Lithuania',
			'+352': 'Luxembourg',
			'+853': 'Macau',
			'+389': 'Macedonia',
			'+261': 'Madagascar',
			'+265': 'Malawi',
			'+60': 'Malaysia',
			'+960': 'Maldives',
			'+223': 'Mali',
			'+356': 'Malta',
			'+692': 'Marshall Islnds',
			'+596': 'Martinique',
			'+222': 'Mauretania',
			'+230': 'Mauritius',
			'+52': 'Mexico',
			'+691': 'Micronesia',
			'+599': 'Minor Outl.Isl.',
			'+373': 'Moldova',
			'+377': 'Monaco',
			'+976': 'Mongolia',
			'+1664': 'Montserrat',
			'+212': 'Morocco',
			'+258': 'Mozambique',
			'+1670': 'N.Mariana Islnd',
			'+264': 'Namibia',
			'+674': 'Nauru',
			'+977': 'Nepal',
			'+31': 'Netherlands',
			'+599': 'Netherlands Antilles',
			'+687': 'New Caledonia',
			'+64': 'New Zealand',
			'+505': 'Nicaragua',
			'+227': 'Niger',
			'+234': 'Nigeria',
			'+683': 'Niue',
			'+672': 'Norfolk Islands',
			'+850': 'North Korea',
			'+47': 'Norway',
			'+968': 'Oman',
			'+680': 'Palau',
			'+970': 'Palestine',
			'+507': 'Panama',
			'+675': 'Pap. New Guinea',
			'+595': 'Paraguay',
			'+51': 'Peru',
			'+63': 'Philippines',
			'+872': 'Pitcairn Islnds',
			'+48': 'Poland',
			'+351': 'Portugal',
			'+1787': 'Puerto Rico',
			'+974': 'Qatar',
			'+242': 'Rep.of Congo',
			'+262': 'Reunion',
			'+40': 'Romania',
			'+7': 'Russian Federation',
			'+250': 'Rwanda',
			'+500': 'S. Sandwich Ins',
			'+239': 'S.Tome,Principe',
			'+290': 'Saint Helena',
			'+685': 'Samoa',
			'+1684': 'Samoa, America',
			'+378': 'San Marino',
			'+966': 'Saudi Arabia',
			'+221': 'Senegal',
			'+381': 'Serbia and Montenegro',
			'+248': 'Seychelles',
			'+232': 'Sierra Leone',
			'+65': 'Singapore',
			'+421': 'Slovakia',
			'+386': 'Slovenia',
			'+677': 'Solomon Islands',
			'+252': 'Somalia',
			'+27': 'South Africa',
			'+82': 'South Korea',
			'+34': 'Spain',
			'+94': 'SriLanka',
			'+1758': 'St. Lucia',
			'+508': 'St.Pier,Miquel.',
			'+1784': 'St. Vincent',
			'+1869': 'St Kitts&amp;Nevis',
			'+249': 'Sudan',
			'+968': 'Sultanate of Oman',
			'+597': 'Suriname',
			'+47': 'Svalbard',
			'+268': 'Swaziland',
			'+46': 'Sweden',
			'+41': 'Switzerland',
			'+963': 'Syria',
			'+886': 'Taiwan',
			'+992': 'Tajikistan',
			'+255': 'Tanzania',
			'+66': 'Thailand',
			'+670': 'TimorLeste',
			'+228': 'Togo',
			'+690': 'Tokelau Islands',
			'+676': 'Tonga',
			'+1868': 'Trinidad and Tobago',
			'+216': 'Tunisia',
			'+90': 'Turkey',
			'+993': 'Turkmenistan',
			'+1649': 'Turksh Caicosin',
			'+688': 'Tuvalu',
			'+256': 'Uganda',
			'+380': 'Ukraine',
			'+971': 'United Arab Emirates',
			'+44': 'United Kingdom',
			'+598': 'Uruguay',
			'+998': 'Uzbekistan',
			'+678': 'Vanuatu',
			'+379': 'Vatican City',
			'+58': 'Venezuela',
			'+84': 'Vietnam',
			'+681': 'Wallis,Futuna',
			'+212': 'West Sahara',
			'+967': 'Yemen',
			'+381': 'Yugoslavia',
			'+263': 'Zimbabwe',
			'+1': 'USA'
		};
	if(!isEmpty(enquiryList)){
		/*populateEnquiryList(enquiryList);*/
		var enq=enquiryList[0];
		var contact=enq.contact;
		populateBasicInfo(enq,contact,sapCodeExist);
		populateAddressInfo(enq,contact);
	}else if(!isEmpty(contact)){
		$("#enquiryTable tbody").empty();
		$('.enquiryId').val("");
		$('.enquiryReportId').val("");
	  	$('.enquiryId').removeAttr("disabled");
	  	
	  	var selectedCode = $('#countryCode').val();
		 if (selectedCode === '+91') {
		        // If country code is India, set NRI to No
				$('.are_you_nri_labelNo').addClass('active');
				$('#areYouAnNRIYes').prop('checked', false);
				$('#areYouAnNRINo').prop('checked', true);
				$('.country_as_international_proof_div').show();
				$('#country_as_international_proof_id').empty();
				$('#country_as_international_proof_id').html('<option value="India">India</option>');
					
		    } else {
		        // If country code is not India, set NRI to Yes
		    	$('.are_you_nri_labelNo').removeClass('active');
				$('.are_you_nri_labelYes').addClass('active');
				$('#areYouAnNRINo').prop('checked', false);
				$('#areYouAnNRIYes').prop('checked', true);
				$('.country_as_international_proof_div').show();
				 var selectedCountryName = countryCodeToName[selectedCode];
			        $('#country_as_international_proof_id').val(selectedCountryName);
		    }
	  	if($("#enquirysource_invite").val()!=null && $("#enquirysource_invite").val().length>3)
		{
	    	loadBrokerContactsFOS();
	    	$("#channelPartnerNameSearch").addClass('disableInputs');
		}
	    else
	    	{
		    	$('#channelPartnerName').val("");
				$("#channelPartnerNameSearch").val("");
				$('#channelPartnerSfid').val("");
				$('#channelPartnerId').val("");
				$('#walkInSource').val("");
				
	    	}
	  	
	  	
		/*$('#channelPartnerName').val("");
		$("#channelPartnerNameSearch").val("");
		$('#channelPartnerSfid').val("");
		$('#channelPartnerId').val("");*/
		$('#brokerContact').val("");
		var hasParam=$('#hasParam').val();
		if(hasParam==="true"){
		   var enquiryType=$("#hiddenEnquiryType").val();
		   $("#isReferredByChannelPartnerRadio"+enquiryType).trigger("click");
		   hideEnquirySourceByEnquiryType(enquiryType,null);
		}else{
		   $("#isReferredByChannelPartnerRadioCP").trigger("click");			   
		   hideEnquirySourceByEnquiryType(null,null);
		}
		//alert("11133");
		//$('#walkInSource').val("");
		$('#phasedto').val("");
	    $('#walkInSourceDetail').val("");
	    $('#otherChannelPartnerName').val("");
	   // $("#desiredUnitType0").trigger("click");
	    		
		populateBasicInfo(null,contact,sapCodeExist);
		populateAddressInfo(null,contact);
		 
		if(contact.hasError && contact.recordType==$("#recordTypeCustomer").val())/*Record Type Customer-"01290000000uHV8AAM"*/{
			$(".commonMessageDiv").css('display','block');
			$('#commonBoldMessage').html("");
			$('#commonBoldMessage').html(contact.message);
		}else{
			$(".commonMessageDiv").css('display','none');
			$('#commonBoldMessage').html("");
		}
	}else{	

		var selectedCode = $('#countryCode').val();
		 if (selectedCode === '+91') {
		        // If country code is India, set NRI to No
				$('.are_you_nri_labelNo').addClass('active');
				$('#areYouAnNRIYes').prop('checked', false);
				$('#areYouAnNRINo').prop('checked', true);
				$('.country_as_international_proof_div').show();
				$('#country_as_international_proof_id').empty();
				$('#country_as_international_proof_id').html('<option value="India">India</option>');
					
		    } else {
		        // If country code is not India, set NRI to Yes
		    	$('.are_you_nri_labelNo').removeClass('active');
				$('.are_you_nri_labelYes').addClass('active');
				$('#areYouAnNRINo').prop('checked', false);
				$('#areYouAnNRIYes').prop('checked', true);
				$('.country_as_international_proof_div').show();
				 var selectedCountryName = countryCodeToName[selectedCode];
			        $('#country_as_international_proof_id').val(selectedCountryName);
		    }

		 
		$('#sourceapplyFlag_id').val("Y");
		enqSlider();
				
			    $('.enquiryId').val("");
			    $('.enquiryReportId').val("");
			    $('.contactReportId').val("");
			    $('.enquiryId').removeAttr("disabled");	
			    //Added by satheesh for invite code
			    if($("#enquirysource_invite").val()!=null && $("#enquirysource_invite").val().length>3)
				{
			    	loadBrokerContactsFOS();
			    	$("#channelPartnerNameSearch").addClass('disableInputs');
				}
			    else
			    	{
				    	$('#channelPartnerName').val("");
						$("#channelPartnerNameSearch").val("");
						$('#channelPartnerSfid').val("");
						$('#channelPartnerId').val("");
						
			    	}
			    
				
				$('#brokerContact').val("");
				var hasParam=$('#hasParam').val();
				if(hasParam==="true"){
				   var enquiryType=$("#hiddenEnquiryType").val();
				   $("#isReferredByChannelPartnerRadio"+enquiryType).trigger("click");
				   hideEnquirySourceByEnquiryType(enquiryType,null);
				}else{
				   $("#isReferredByChannelPartnerRadioCP").trigger("click");
				   hideEnquirySourceByEnquiryType(null,null);
				}
				/*$('#isReferredByChannelPartnerInput').val("Partner");
			    $('label[labelName="isReferredByChannelPartner"][value="CP"]').trigger("click");
			   */ 
				//alert("11144");
				if($("#enquirysource_invite").val()!=null && $("#enquirysource_invite").val().length>3)
				{
					
				}
				else
					{
					$('#walkInSource').val("");
					}
				
				$('#phasedto').val("");
			    $('#walkInSourceDetail').val("");
			    $('#otherChannelPartnerName').val("");
			    /*$('input[name="desiredUnitType"][value="'+enq.desiredUnitType+'"]').trigger('click');*/
			   // $("#desiredUnitType0").trigger("click");
			$('.contactId').val("");
			$('.contactId').removeAttr("disabled");				
			$('#firstName').val("");
			$('#lastName').val("");
			$('#email').val("");
			$('#dateOfBirth').val("");
			$('#ageGroup').val("");
			$('#industry').val("");				
			$('#addressLine1').val("");
			$('#addressLine2').val("");
			$('#residentialState').val("");
			$('#residentialCountry').val("");
			$('#city').val("");
			$('#pinCode').val("");
			$('#locality').val("");
			$('#locality').val("");
		    $("#purpose").val("");
		    $("#budget").val("");
		    $("#carpetAreaRequirement").val("");
		    $("#employmentStatus").val("");
		    $('#designationCust').val("");
		    $("#companyName").val("");
		    $("#officeAddress").val("");
		    
		    $('#officelat').val("");
			$('#officelng').val("");
			$('#reslat').val("");
			$('#reslng').val("");
		    
		    $("#officeCity").val("");
		    $("#officePinCode").val("");
		    $('#custNameorMobileShow').text("Mobile No.: "+$('#hiddenMobileNo').val());
	}

}
function saveBaseInfo(event,el){
    event.preventDefault();
	
	/*$('#mainPageLoad').show();*/
   /* if($("#channelPartnerName").val()==""){ 	
    	
    	alert("add channel name");
    	$(this).scrollTop(0);
    	return;
    }*/
    
   /* $(".swal2-buttonswrapper").attr("readonly","readonly");
    $(".swal2-buttonswrapper").addClass('disableInputs');
	var url=$("#contextPath").val();
	swal({
        title: "Done",
        text: "Thank You. Your token no. sent on your mobile number",
        icon: "success",
        type: "success",
        dangerMode: true,
      }).then(function(isConfirm) {
        if (isConfirm) {
        	var countryCode=$("#countryCode").val();
        	var mobileNo=$("#mobileNo").val();
        	countryCode=countryCode.replace("+", "%2B");
        	var code=countryCode+mobileNo;
        	var code = contact.mobileNo;
        	code=code.replace("+", "%2B");
        	window.location.href=url+"/"+"success"+"?enquiryid="+enq.enquiryId+"&mobileno="+code;
        } 
      });			

*/	submitIt("enquiryRequestBasicInfoForm","saveBaseInfo","savebasicInfoResp");
	 $(this).scrollTop(0);
}


function updateflagatinviteCode(invitecode)
{
	http://localhost:8080/walkinform/updateVisitedflag/766026
	var updatflag = pageContext+"updateVisitedflag/"+invitecode;
	$.getJSON(updatflag, function (data) {
		console.log('Updating the flag and sitivisit timestamp')
	}).done(function() {
	});
}

/*function saveAddressInfo(event,el){
	submitIt("enquiryRequestAddressInfoForm","saveAddressInfo","saveAddressInfoResp");
}*/

function saveRequirementRequest(event,el){
	submitIt("enquiryRequestRequirementInfoForm","saveRequirementInfo","saveRequirementInfoResp");
	 $(this).scrollTop(0);
}

function saveOtherRequest(event,el){
	submitIt("enquiryRequestOtherInfoForm","saveOtherInfo","saveOtherInfoResp");
	 $(this).scrollTop(0);
}

function populateBasicInfo(enq,contact,sapCodeExist){
	
	$(".loyal_customer_txt").remove()
		if (sapCodeExist == true) {
			$('#custNameorMobileShow').after(
				'<p class="loyal_customer_txt" style="margin-top:10px; color:green; font-weight:bold;">This is already our existing customer.</p>'
			);
		}

	//alert("test543"+enq.phasedto.name);
		if(!isEmpty(enq)){
			$('.enquiryId').val(enq.enquiryId);
			/*$('.enquirysfid').val(enq.sfid);*/
			/*$('.enquirysfid').removeAttr("disabled");*/
			$('.enquiryId').removeAttr("disabled");
			/*$('isReferredByChannelPartner')*/
			var projectSfid=enq.project==null?"":enq.project.sfid;
			$('.projectSfid').val(projectSfid);
			var channelPartner=enq.channelPartner;
			
			var brokerContact=enq.brokerContact;
			if(!isEmpty(channelPartner)){
				$("#channelPartnerNameSearch").val(channelPartner.name);
				$('#channelPartnerName').val(channelPartner.name);
				$('#channelPartnerSfid').val(channelPartner.sfid);
				$('#channelPartnerId').val(channelPartner.channelPartnerId);
				loadBrokerContacts();
				loadBrokerContactsFOS();
			}
			if(!isEmpty(brokerContact)){
				$('#brokerContact').val(brokerContact.sfid);
				$('#brokerContactId').val(brokerContact.contactId);
			}
			$('#isReferredByChannelPartnerInput').val(enq.isReferredByChannelPartner);
			var cpHS=enq.isReferredByChannelPartnerFlag;
			/*$('label[labelName="isReferredByChannelPartner"]').removeClass("active");*/
			 
			if(cpHS!=null && cpHS!=""){
			   $('label[labelName="isReferredByChannelPartner"][value="'+cpHS+'"]').trigger("click");
			   hideEnquirySourceByEnquiryType(cpHS,null);
			}
			else if(cpHS=="NSP"){
				hideEnquirySourceByEnquiryType(null,enq);
				
			}
			else{
			
				if(!isEmpty(channelPartner) && !isEmpty(brokerContact) && enq.isReferredByChannelPartner==='Partner'){
					 $("#isReferredByChannelPartnerRadioCP").trigger("click");
				}else if(enq.isReferredByChannelPartner==='Direct' && !isEmpty(enq.walkInSource)){
					 $("#isReferredByChannelPartnerRadioD").trigger("click");
				}else if(enq.isReferredByChannelPartner==='Partner' && !isEmpty(enq.otherChannelPartner)){
					 $("#isReferredByChannelPartnerRadioO").trigger("click");
					
			    }
				hideEnquirySourceByEnquiryType(null,enq);
			}
			/*isReferredChanged(cpHS);*/
			
			//$('#walkInSource option[value="'+enq.walkInSource+'"]').attr('selected','selected');
			
			//$('#walkInSource').find('option[value='+enq.walkInSource+']').attr('selected','selected');
			
			
			//$('#walkInSource').find('option[value='+enq.walkInSource+']').attr('selected','selected');
			//alert("11155");
			
			$('#walkInSource').val(enq.walkInSource);
			if(enq.phasedto!=null)
				$('#phasedto').val(enq.phasedto.sfid);
			if(enq.walkInSource==='Referral')
				{
					$("#isReferredByChannelPartnerInput").val("Direct");
					$("#hiddenEnquiryTypeOTP").val('D');
					$(".referred_by_name").show();
					//$('#referredbyId').val(enq.referredbyDto);
					$('#referredbyId').val(enq.referral_name);
					$('#referral_lookup_div').hide();
					$('#walkInSourceReferralID').val(enq.walkInSourceReferral);
					$("#walkInSourceReferralID").addClass('disableInputs');
					$("#referredbyId").addClass('disableInputs');
					$('#contactreferral_id').val(enq.contact_referral__c);
					if(enq.walkInSourceReferral=="Group Employee")
					{
						$('#referral_existing_resale_cust').hide();
						$('#referral_godrej_employee_select').show();
						$('#employee_Referral_id').val(enq.employee_Referral__c);
						$('#employee_Company_name_id').val(enq.employee_Company_name__c);
						$('#employee_mobile_id').val(enq.employee_mobile__c);
					}
					else if(enq.walkInSourceReferral=="Booked/ Existing Client")
					{
						$("#referral_existing_resale_cust").hide();
					}
					else
					{
						$('#referral_existing_resale_cust').show();
						$('#referral_godrej_employee_select').hide();
						$('#referral_Name_id').val(enq.referral_Name__c);
						$('#referral_Project_Name_id').val(enq.referral_Project_Name__c);
						$('#referral_Mobile_No_id').val(enq.referral_Mobile_No__c);
						$('#referral_Email_ID_id').val(enq.referral_Email_ID__c);
						
					}
				}
			/*Added by Satheesh Kyahtam 
			Task: Walkinform walkin source front end change as per business requirment
			Date : 28th May 2023*/
			if(enq.walkInSource==='Channel Partner')
			{
				//alert("Channel Partner Selected***");
				$('#hiddenEnquiryType').val("CP");
				$("#isReferredByChannelPartnerInput").val("Partner");
				$(".ischannelPartnerRadio").show();
				//$("#FOS_name_against_CP").val(enq.brokerContact.sfid);
				//$('#FOS_name_against_CP option[value="0036F000026tTIEQA2]').attr("selected", "selected");
				if(enq.brokerContact!=null)
					{
						$('#if_broker_contact_is_new').hide();
						$('#if_broker__contact_already_tagged').show();
						$('#FOS_name_against_CP_Name').val(enq.brokerContact.firstName+" "+enq.brokerContact.lastName);
						$('#FOS_name_against_CP_sfid').val(enq.brokerContact.sfid);
						$("#FOS_name_against_CP_Name").addClass('disableInputs');
					}
				else
					{
						$('#if_broker_contact_is_new').show();
						$('#if_broker__contact_already_tagged').hide();
					}
				//$("#FOS_name_against_CP").val(enq.brokerContact.name);
			}
			if(enq.walkInSource==='Other BTL activities')
			{
				$('#other_btl_activities_select').show();
				$('#bTL_Walk_In_Source_id').val(enq.bTL_Walk_In_Source__c);
				$('#name_of_Corporate_society_bank_BTL_id').val(enq.name_of_Corporate_society_bank_BTL__c);
				$("#isReferredByChannelPartnerInput").val("Direct");
			}
			$(".referred_by_name_repurchase").hide();
			if(enq.walkInSource==='Loyalty/Repurchase')
			{
				/*$("#other_btl_activities_select").hide();
				$("#isReferredByChannelPartnerCP").hide();
				$(".hideChannelPartnerType").hide();*/
				$("#isReferredByChannelPartnerInput").val("Direct");
				$("#hiddenEnquiryTypeOTP").val('D');
				
//					if($("#walkInSourceloyltyID").val()=="Existing Customer")
				if(enq.loyalty_Re_purchase__c=="Existing Customer")
						{
							$(".re-purchase_name_div").show();
							$(".referred_by_name_repurchase").show();
							$("#referredby_repurchaseId").val(enq.contact_loyalty_referral_name);
							$("#Loyality_existing_resale_cust").hide();
							$('#referredbyId').val(enq.referral_name);
							$('#walkInSourceloyltyID').val(enq.loyalty_Re_purchase__c);
							$("#walkInSourceloyltyID").addClass('disableInputs');
							$("#referredby_repurchaseId").addClass('disableInputs');
							$('#contactloyalty_id').val(enq.contact_Loyalty__c);
							
						}
					else
						{
				
						$(".re-purchase_name_div").show();
						$('#walkInSourceloyltyID').val(enq.loyalty_Re_purchase__c);
						$("#walkInSourceloyltyID").addClass('disableInputs');
						$("#Loyality_existing_resale_cust").show();
						$("#loyalty_Customer_Name_id").val(enq.loyalty_Customer_Name__c);
						$("#loyalty_Customer_Project_Name_id").val(enq.loyalty_Customer_Project_Name__c);
						$("#loyalty_Customer_Mobile_No_id").val(enq.loyalty_Customer_Mobile_No__c);
						$("#loyalty_Customer_Email_ID_id").val(enq.loyalty_Customer_Email_ID__c);
						$('#contactloyalty_id').val(enq.contact_Loyalty__c);
						}
				
			}
			
			if(enq.walkInSource==='Godrej Employee')
			{
				$('#godrej_group_employee_Walkin_cust').show();
				var company_name = enq.employee_Company_name__c.replace(",","");
				$('#godrej_group_employee_Walkin_option').val(company_name);
				$("#isReferredByChannelPartnerInput").val("Direct");
			}
			
			//8888444347
			
			/*if(enq.walkInSource==='Referral')
				{
					$(".referred_by_name").show();
					$('#referredbyId').val(enq.referredbyDto);
					$("#referredbyId").addClass('disableInputs');
				}
			else
				{
					$(".referred_by_name").hide();
				}*/
			//alert(enq.enquiryReport.referredby);
			
			$('#walkInSourceDetail').val(enq.walkInSourceDetail);
			$('#sourceapplyFlag_id').val(enq.issource_apply);
			
			//$('#otherChannelPartnerName').val(enq.otherChannelPartner);
			/*$('input[name="desiredUnitType"][value="'+enq.desiredUnitType+'"]').trigger('click');*/
			
			$('.enquiryId').val(enq.enquiryId);
			/*$('.enquirysfid').val(enq.sfid);*/
			loadEnquiryReport(enq);
			if(!isEmpty(contact=enq.contact)){
				contact=enq.contact;
			}else if(!isEmpty(enq.contactId)){
				contact=enq.contactId;
			}
			/* $("#enquiryComments").val(enq.otherChannelPartner);*/
			 if(enq.hasError && enq.nonEdit==="ENQUIRY")
			 {
			    if (sapCodeExist == null || !sapCodeExist) {
			    $(".enquiryFields").attr("readonly","readonly");
			    $(".enquiryFields").addClass('disableInputs');
			    }
			   /* $("#enquiryCommentsDiv").css('display','block');*/
			   /* $("#enquiryComments").attr('name',"enquiryNonEditComment");
			    $("#enquiryComments").addClass('requiredField');*/
			  /*  $("#enquiryComments").val(enq.otherChannelPartner);*/
			    
			   /* if(contact.recordType==$("#recordTypeProspect").val())
			    {
			    	 $(".contactFields").attr("readonly","readonly");
			    	 $(".contactFields").addClass('disableInputs');
			    }*/
//			    if(enq.are_you_an_NRI__c=="Yes")
//				{
//					$('.are_you_nri_labelNo').removeClass('active');
//					$('.are_you_nri_labelYes').addClass('active');
//					$('#areYouAnNRINo').prop('checked', false);
//					$('#areYouAnNRIYes').prop('checked', true);
//					$('.country_as_international_proof_div').show();
//				}else{
//					$('.are_you_nri_labelNo').removeClass('active');
//					$('.are_you_nri_labelYes').addClass('active');
//					$('#areYouAnNRIYes').prop('checked', false);
//					$('#areYouAnNRINo').prop('checked', true);
//					$('.country_as_international_proof_div').show();
//				}
			    
			    if(enq.are_you_an_NRI__c=="Yes")
				{
			    	// Enable editing for NRI status fields
			    	$('.are_you_nri_labelNo').removeClass('disableInputs active');  // Remove disabling classes
			    	$('.are_you_nri_labelYes').removeClass('disableInputs').addClass('active');
			    	$('#areYouAnNRINo').prop('checked', false).removeAttr('disabled');  // Enable radio buttons
			    	$('#areYouAnNRIYes').prop('checked', true).removeAttr('disabled');  // Enable radio buttons
			    	$('.country_as_international_proof_div').show();
			    	$('#country_as_international_proof_id').removeClass('disableInputs');;
			    	
				}else{
					$('.are_you_nri_labelYes').removeClass('disableInputs active');  // Remove disabling classes
			    	$('.are_you_nri_labelNo').removeClass('disableInputs').addClass('active');
			    	$('#areYouAnNRIYes').prop('checked', false).removeAttr('disabled');
					$('#areYouAnNRINo').prop('checked', true).removeAttr('disabled');  // Enable radio buttons
			    	$('.country_as_international_proof_div').show();
			    	$('#country_as_international_proof_id').removeClass('disableInputs');;
				}
			    
			 }else{
			    $(".enquiryFields").removeAttr("readonly","readonly");
			   /* $("#enquiryCommentsDiv").css('display','none');
			    $("#enquiryComments").removeAttr('name',"enquiryNonEditComment");
			    $("#enquiryComments").removeClass('requiredField');*/
			    $("#enquiryComments").val("");
			    $(".enquiryFields").removeClass('disableInputs');
			   
				$('#brokerContact').val("");
				//alert("11122");
				if($("#enquirysource_invite").val()!=null && $("#enquirysource_invite").val().length>3)
				{
					
				}
				else
					{
					$('#walkInSource').val("");
					 $('#channelPartnerName').val("");
						$("#channelPartnerNameSearch").val("");
						$('#channelPartnerSfid').val("");
						$('#channelPartnerId').val("");
					}
				//$('#walkInSource').val("");
				$('#phasedto').val("");
			    $('#walkInSourceDetail').val("");
			    $('#otherChannelPartnerName').val("");
			    $('#otherChannelPartnerMobileNo').val("");
			    $('#cp_fos_contact_no_id').val("");
			    $('#cp_fos_name_id').val("");
			    $('#walkInSourceReferral').val("");
			    $('#referredbyId').val("");
			   
			   /* if(contact.recordType==$("#recordTypeProspect").val())
			    {			    	
			    	$(".contactFields").removeAttr("readonly","readonly");
			    	$(".contactFields").removeClass('disableInputs');
			    }*/
			 }	
			 if(enq.hasError){
					$(".commonMessageDiv").css('display','block');
					$('#commonBoldMessage').html("");
					$('#commonBoldMessage').html(enq.message);
			 }else{
					$(".commonMessageDiv").css('display','none');
					$('#commonBoldMessage').html("");
			 }
		} else{
			enqSlider();
		}
		
		if(!isEmpty(contact)){			
		    if(contact.recordType==$("#recordTypeCustomer").val())
		    {
		    	$(".contactFields").attr("readonly","readonly");
		    	 $(".contactFields").addClass('disableInputs');
		    }else{
		    	$(".contactFields").removeAttr("readonly","readonly");
		    	$(".contactFields").removeClass('disableInputs');
		    }
			/*$('#salutation').val(contact.salutation);*/
			$('.contactId').val(contact.contactId);
			$('.contactId').removeAttr("disabled");
			
			$('#firstName').val(contact.firstName);
			$('#lastName').val(contact.lastName);
			$('#email').val(contact.otherEmail);
			$('#dateOfBirth').val(getDate(contact.dateOfBirth));
			/*$('#ageGroup').val(contact.ageGroup);
			$('#industry').val(contact.industry);*/
			
			$('#addressLine1').val(contact.addressLine1);
			var addressLine3=contact.addressLine3==null?"":contact.addressLine3;
			var addressLine2=(contact.addressLine2==null || contact.addressLine2=='null')?"":contact.addressLine2;
			
			$('#addressLine2').val(addressLine2+addressLine3);
			$('#residentialState').val(contact.residentialState);
			$('#residentialCountry').val(contact.residentialCountry);
			$('#city').val(contact.city);
			$('#pinCode').val(contact.pinCode);
			$('#locality').val(contact.locality);
			$('#custNameorMobileShow').text("Welcome "+contact.firstName+" "+contact.lastName+"");
			loadContactReport(contact);
		}
		 $(this).scrollTop(0);
}
function loadEnquiryReport(enq){
	//debugger
	//debugger
//alert(enq.are_you_an_NRI__c)
	if(!isEmpty(enq) && !isEmpty(enq.enquiryReport)){
		var enquiryReportId=enq.enquiryReport==null?'':enq.enquiryReport.enquiryReportId;
		$('.enquiryReportId').val(enquiryReportId);	
		$('input.vastuPreference[value="'+enq.enquiryReport.vastuPreference+'"]').trigger('click');
		$('input.unitAvailability[value="'+enq.enquiryReport.unitAvailability+'"]').trigger('click');
		$('input.accompaniedBy[value="'+enq.enquiryReport.accompaniedBy+'"]').trigger('click');
		$('input.dealNegotiation[value="'+enq.enquiryReport.dealNegotiation+'"]').trigger('click');
		$('input.constructionStatus[value="'+enq.enquiryReport.constructionStatus+'"]').trigger('click');
		$('input.timeframeToBook[value="'+enq.enquiryReport.timeframeToBook+'"]').trigger('click');
		$('input.sourceOfFunding[value="'+enq.enquiryReport.sourceOfFunding+'"]').trigger('click');
		$('#allocatedSalesManager').val(enq.enquiryReport.allocatedSalesManager);
		$('input.desiredUnitType[value="'+enq.enquiryReport.desiredUnitType+'"]').trigger('click');
		$('input.haveWeMetBefore[value="'+enq.enquiryReport.haveWeMetBefore+'"]').trigger('click');

		$('#country_as_international_proof_id').val(enq.customer_location_at_the_time_of_booking__c);
		if(enq.are_you_an_NRI__c=="Yes")
			{
				$('.are_you_nri_labelNo').removeClass('active');
				$('.are_you_nri_labelYes').addClass('active');
				$('#areYouAnNRINo').prop('checked', false);
				$('#areYouAnNRIYes').prop('checked', true);
				$('.country_as_international_proof_div').show();
			}
		
//		else if(enq.are_you_an_NRI__c=="No")
//			{
//				$('.country_as_international_proof_div').hide();
//			}
//		else
//			$('.country_as_international_proof_div').show();
		
		$('input.areYouAnNRI[value="'+enq.are_you_an_NRI__c+'"]').trigger('click');
		$('#purpose').val(enq.enquiryReport.purpose);
		$('#budget').val(enq.enquiryReport.budget);
		$("#carpetAreaRequirement").val(enq.enquiryReport.carpetAreaRequirement);
		$('#otherChannelPartnerName').val(enq.enquiryReport.cpComments);
		
		$('#cp_fos_name_id').val(enq.enquiryReport.cp_fos_name.trim());
		$('#cp_fos_contact_no_id').val(enq.enquiryReport.cp_fos_contact_no.trim());
		
		
		if(enq.cp_GPL_CP_Mobile__c!=null)
			{
				 $(".enquiryFieldsCP").attr("readonly","readonly");
				 $(".enquiryFieldsCP").addClass('disableInputs');
				 $('#otherChannelPartnerMobileNo').val(enq.cp_GPL_CP_Mobile__c);
			}
		else
			{
				$('#otherChannelPartnerMobileNo').val(enq.cp_GPL_CP_Mobile__c);
			}
		//$(".isReferredByChannelPartnerMobileO").removeAttr("disabled");
		if(enq.enquiryReport.is_revisit=="Yes")
			{
				$('#lastvisitdate_div').show();
				$('.is_revisit').val(enq.enquiryReport.is_revisit);
				var date = new Date(enq.dateOfSiteVisit);
				var newdate= (date.getMonth() + 1) + '/' + date.getDate() + '/' +  date.getFullYear();
				$('#lastvisitdate').val(newdate);
				$('#lastvisitdate').attr('name', 'enquiryReport.lastvisitdate');
			}
	}
	 $(this).scrollTop(0);
	 
	 
	 
	 enqSlider();
}



function enqSlider(){

	//alert ("12345 sssssssss");
//alert($("#budget").val());
	if(flag){  
	//	alert($("#budget").val());	
	//	alert ("IFFFFFFFFFFFFFF");
		
		// Without JQuery
		var slider = new Slider("#ex13", {
			ticks: [
			    2000000, 10000000, 20000000, 40000000, 50000000,
			    100000000, 150000000, 200000000, 250000000, 300000000
			],
			ticks_labels: [
			    '20L', '1Cr', '2Cr', '4Cr', '5Cr',
			    '10Cr', '15Cr', '20Cr', '25Cr', '30Cr'
			],
			ticks_positions: [
			    0,       // First tick at 0%
			    11.11,   // Second tick at ~11.11%
			    22.22,   // Third tick at ~22.22%
			    33.33,   // Fourth tick at ~33.33%
			    44.44,   // Fifth tick at ~44.44%
			    55.55,   // Sixth tick at ~55.55%
			    66.66,   // Seventh tick at ~66.66%
			    77.77,   // Eighth tick at ~77.77%
			    88.88,   // Ninth tick at ~88.88%
			    100      // Last tick at 100%
			],
		    //ticks_snap_bounds: 60,
		    tooltip: 'always',
		   step: 100000,
		   value: $("#budget").val(),
		   formatter: function(value) {
			   
			   //alert ("Value ::: " + value);
			   
			   
			   /* var x=value;
			   x=x.toString();
			   var lastThree = x.substring(x.length-3);
			   var otherNumbers = x.substring(0,x.length-3);
			   if(otherNumbers != '')
			       lastThree = ',' + lastThree;
			   var res = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree; */

				if(value >= 10000000) value = (value/10000000).toFixed(2) + ' Cr';
				else if(value >= 100000) value = (value/100000).toFixed(2) + ' Lac';
				else if(value >= 1000) value = (value/1000).toFixed(2) + ' K';
				
				
				//return val;
			   
			   
			   return value;
			}
		    
		});
			
			
		var slider = new Slider("#ex14", {
		    ticks: [200, 500, 1000, 1500, 2000, 2500],
		    ticks_labels: ['200', '500', '1000', '1500', '2000', '2500' ],
		    ticks_positions: [0, 20, 40, 60, 80, 100],
		    //ticks_snap_bounds: 60,
		    tooltip: 'always',
		   step: 50,
		   value: $("#carpetAreaRequirement").val(),
			formatter: function(value) {
			   
			   
			   
			   return value + ' sqft';
			}
		    
		});
		
		
		
		//flag=false;  
	}
	
	
	



}


function loadContactReport(contact){
	if(!isEmpty(contact) && !isEmpty(contact.contactReport)){
		var contactReportId=contact.contactReport==null?'':contact.contactReport.contactReportId;
		$('.contactReportId').val(contactReportId);
		$('input.customerGender[value="'+contact.contactReport.gender+'"]').trigger('click');
		$('input.customerClassification[value="'+contact.contactReport.customerClassification+'"]').trigger('click');
		$("#ethnicity").val(contact.contactReport.ethnicity);
		$('#currentResidence').val(contact.contactReport.currentResidenceType);
		$('#currentResidenceOwnership').val(contact.contactReport.currentResidenceOwnership);
		$('#occupation').val(contact.contactReport.occupation);
		
		$('#officeCity').val(contact.contactReport.officeCity);
		$('#officePinCode').val(contact.contactReport.officePincode);
		$('#officeAddress').val(contact.contactReport.officeAddress);
		
		$('#officelat').val(contact.contactReport.officelat);
		$('#officelng').val(contact.contactReport.officelng);
		$('#reslat').val(contact.contactReport.reslat);
		$('#reslng').val(contact.contactReport.reslng);
		
		$('#ageGroup').val(contact.contactReport.ageGroup);
		$('#employmentStatus').val(contact.contactReport.employmentStatus);
		$('#designationCust').val(contact.designation);
	}
}
function populateAddressInfo(enq,contact){
		if(!isEmpty(enq)){
			$('.enquiryId').val(enq.enquiryId);
			/*$('.enquirysfid').val(enq.sfid);*/
			/*$('#budget').val(enq.budget);*/
			/*$('#purpose').val(enq.purpose);*/
			/*$('#requiredPossesionTimeLine').val(enq.requiredPossesionTimeLine);*/
			if(!isEmpty(enq.contact)){
				contact=enq.contact;
			}else if(!isEmpty(enq.contactId)){
				contact=enq.contactId;
			}
			
		}
		
		if(!isEmpty(contact)){
			/*$('#currentResidence').val(contact.currentResidenceType);
			$('input[name="currentOwnershipType"]').val(contact.currentOwnershipType);
			$('#occupation').val(contact.occupation);*/
			/*$('#officeLocality').val(contact.officeLocality);*/
			$('#companyName').val(contact.companyName);
			/*$('#designation').val(contact.designation);
			$('#officeCity').val(contact.officeCity);
			$('#officePinCode').val(contact.officePinCode);
			$('#officeAddress').val(contact.companyLocality);*/
			$('.contactId').val(contact.contactId);
			$('.contactId').removeAttr("disabled");
		}
	}

/*function populateRequirementInfo(data){
	if(!isEmpty(data)){
		var enq=data.objectMap.enquiry;
		var contact;

		if(!isEmpty(enq)){
			
			contact=enq.contact;
		}else{
			contact=data.objectMap.contact;
		}
		
		if(!isEmpty(contact)){
			$('.contactId').val(contact.contactId);
		}
	}
}

function populateOtherInfo(data){
	if(!isEmpty(data)){
		var enq=data.objectMap.enquiry;
		var contact;
		if(!isEmpty(enq)){
			$('.enquiryId').val(enq.enquiryId);
			contact=enq.contact;
		}else{
			contact=data.objectMap.contact;
		}
		
		if(!isEmpty(contact)){
			
		}
	}
}*/

function savebasicInfoResp(data){
	//debugger
	var enq=data.objectMap.EnquiryRequest;
	var contact =enq.contact;
	console.log("mobileNo:-"+contact.mobileNo);
	console.log("countryCode:-"+contact.countryCode);
	console.log("mobile:-"+contact.mobile);
	
	$(".enquiryId").removeAttr('disabled');
	$(".contactId").removeAttr('disabled');
	/*$('.enquirysfid').removeAttr('disabled');*/
	/*$('.enquirysfid').val(enq.sfid);*/
	$(".enquiryId").val(enq.enquiryId);
	$(".contactId").val(contact.contactId);
	
	var enquiryReport=enq.enquiryReport;
	var contactReport=enq.contact.contactReport;
	$(".enquiryReportId").val(enquiryReport.enquiryReportId);
	$(".contactReportId").val(contactReport.contactReportId);
	
	if(data.success){
		$("#mainPageLoad").hide();
		var hasParam=$('#hasParam').val();
		debugger;
		if(hasParam==="true"){
			//alert("Success");	
			var url=$("#contextPath").val();
			var countryCode=$("#countryCode").val();
        	var mobileNo=$("#mobileNo").val();
        	countryCode=countryCode.replace("+", "%2B");
        	var code=countryCode+mobileNo;
        	
//        	var code = contact.mobileNo;
        	
        	code=code.replace("+", "%2B");
        	
        	//alert($("#projectSfid").val());//generateWalkinToken
//        	window.location.href=url+"/"+"generateWalkinToken"+"?enquiryid="+enq.enquiryId+"&mobileno="+code+"&projectSFID="+$("#projectSfid").val()+"&projectName="+$("#projectName").val();
        	//window.location.href=url+"/"+"generateWalkinToken"+"?enquiryid="+enq.enquiryId+"&mobileno="+code+"&projectSFID="+$("#projectSfid").val()+"&projectName="+$("#projectName").val();
            debugger;
            
           /* console.log("Channel Partner Name:-"+enq.channelPartner);
            console.log("Other Channel Partner Name:-"+enq.otherChannelPartner);
            console.log("Channel Partner Flag:-"+enq.isReferredByChannelPartnerFlag);
			var cpname=""; 
			if(enq.channelPartner!=null && enq.channelPartner!=undefined)
				{
					cpname = enq.channelPartner.name
				}
			else if(enq.isReferredByChannelPartnerFlag="O")
				{
					cpname=enq.otherChannelPartner;
				}*/
            var firstname="",lastname = "";
			if(data.objectMap.EnquiryRequest.contact.lastName!=null && data.objectMap.EnquiryRequest.contact.lastName.length>=1)
				lastname =data.objectMap.EnquiryRequest.contact.lastName;
			if(data.objectMap.EnquiryRequest.contact.firstName!=null && data.objectMap.EnquiryRequest.contact.firstName.length>=1)
				firstname =data.objectMap.EnquiryRequest.contact.firstName;
			
			$.get(url+"/generateWalkinToken",{"enquiryid":enq.sfid,"mobileno":mobileNo,"projectSFID":$("#projectSfid").val(),"projectName":$("#projectName").val()
        		,"countryCode":contact.countryCode,"firstname":firstname,"lastname":lastname},function(data){//,"cpflag":enq.isReferredByChannelPartnerFlag,"cpname":cpname				 
        	}).done(function(data){
        	});
			
			swal({
		        title: "Done",
		        text: "Thank You. Your token no. sent on your mobile number",
		        icon: "success",
		        type: "success",
		        dangerMode: true,
		      }).then(function(isConfirm) {
		        if (isConfirm) {
		        	window.location.href=url+"/"+"success"+"?enquiryid="+enq.enquiryId+"&mobileno="+code+"&projectSFID="+$("#projectSfid").val()+"&projectName="+$("#projectName").val();
		        	console.log('OK');
		        	
		        } 
		      });	 		
		}else{
			/*showMessage(data);*/
			if(data.success){
				switchToNextTab();
			}
		}
		if($("#enquirysource_invite").val()!=null && $("#enquirysource_invite").val().length>3)
		{
		 //call update query for site visist done
		  updateflagatinviteCode($("#invite_code").val());//
		}
	}else{
		$("#mainPageLoad").hide();
		showMessage(data);
	}
	
}

function saveRequirementInfoResp(data){
	showMessage(data);
	if(data.success){
		switchToNextTab();
	}
}

/*function saveAddressInfoResp(data){
	showMessage(data);
	if(data.success){
		switchToNextTab();
	}
}
*/
function saveOtherInfoResp(data){
	showMessage(data);
}

function showMessage(data){
	var respMessage=data.message;
	swal(respMessage);
}

function switchToNextTab(){
	$('.nav-tabs > .active').next('li').find('a').trigger('click');
	$(".commonErrorDiv").css('display','none');
}

function getExistingInfo(){
	
	/*$("#mainPageLoad").show();*/	
	var mobileNo=$('#mobileNo').val();
	if(mobileNo.length==10){		
		var countryCode=$('#countryCode').val();
		/*var url=$("#contextPath").val();*/
		//Change By Satheesh Kyatham
//		var resp=fetchData("getExistingRecords",countryCode+mobileNo,"GET");
		var resp=fetchData("getExistingRecords",countryCode+"/"+mobileNo,"GET");
		populateEnquiryAndContact(resp);
	}
}

function populateEnquiry(event){
	//debugger
	/*event.preventDefault();*/
	$('#mainPageLoad').show();
	$("#notSelectError").hide();
	var selectedEnq=$("input[name='enquiryRowId']:checked").val();
	    $('#multiEnq').modal('hide');
		var enq=enqArray["enquiry"+selectedEnq];
		var contact;
		/*var channelPartner=enq.channelPartner==null?'':enq.channelPartner;*/
		/*var brokerContact=enq.brokerContact==null?'':enq.brokerContact;*/
		if(!(isEmpty(enq.contact))){
			contact=enq.contact;
		}else{
			contact=enq.contactId;
		}		
		populateBasicInfo(enq,contact,null);
		populateAddressInfo(enq,contact);
		$("html, body").animate({ scrollTop: 0 }, "slow");
		$(".commonErrorDiv").css('display','none');
	/*if(!isEmpty(channelPartner) && !isEmpty(brokerContact) && enq.isReferredByChannelPartner==='Partner'){
		 $("#isReferredByChannelPartnerRadioCP").trigger("click");
	}else if(enq.isReferredByChannelPartner==='Direct' && !isEmpty(enq.walkInSource)){
		 $("#isReferredByChannelPartnerRadioD").trigger("click");
	}else if(enq.isReferredByChannelPartner==='Partner' && !isEmpty(enq.otherChannelPartner)){
		 $("#isReferredByChannelPartnerRadioO").trigger("click");
    }*/
	$('#mainPageLoad').hide();
}

function populateEnquiryList(enquiryList){
	//debugger
	var tr="";
	
	$("#enquiryTable tbody").empty();
	$.each(enquiryList,function(idx,enquiry){
		
		var enquiryDate=enquiry.dateOfEnquiry==null?'':formatDate(enquiry.dateOfEnquiry);
		var enquiryId=enquiry.enquiryId==null?'':enquiry.enquiryId;
		var type=enquiry.isReferredByChannelPartner==null?'':enquiry.isReferredByChannelPartner;
		var status=enquiry.enquiryStatus==null?'':enquiry.enquiryStatus;
		enqArray["enquiry"+enquiryId]=enquiry;
		
		tr=	"<tr>"+
		"<td class='col-sm-3'><input type='radio' name='enquiryRowId' value='"+enquiryId+"'/></td>" +
		"<td class='col-sm-3'>"+ enquiryDate +"</td>" +
		"<td class='col-sm-3'>"+ enquiryId +"</td>" +
		"<td class='col-sm-3'>"+ type +"</td>" +
		"<td class='col-sm-3'>"+ status +"</td>" +
		"<td class='col-sm-3'>"+ "" +"</td>" +
		"<td class='col-sm-3'>"+ "" +"</td>" +
		"</tr>";
		
		$("#enquiryTable tbody").append(tr);
	});
	/*$('#multiEnq').modal('show');*/
	$('#multiEnq').modal({backdrop: 'static', keyboard: false})  
}
function hideEnquirySourceByEnquiryType(enquiryTypeCode,enq){
	debugger;
   if(!isEmpty(enquiryTypeCode)){
	if(enquiryTypeCode=='CP'){
		$(".hideDirectType").hide();
		$(".hideChannelPartnerType").show();
		$("#enquirySourceTextDiv").show();
	}else if(enquiryTypeCode=='D'){
		$(".hideChannelPartnerType").hide();
		if($("#isReferredByChannelPartnerInput").val()!="Direct"){
			isReferredChanged("D");
		}
		$(".hideDirectType").hide();/*$(".hideDirectType").show();*/
		$("#enquirySourceTextDiv").hide();
	}else if(enquiryTypeCode=='O'){
		$(".hideDirectType").hide();
		$(".hideChannelPartnerType").show();
		$("#enquirySourceTextDiv").show();
	}
  }else if(!isEmpty(enq)){
	    var channelPartner=enq.channelPartner;
		var brokerContact=enq.brokerContact;
		 /* Changed by Satheesh K - Date : 10-06-2020 - Requested By: Prakash Idnani - Comments: Source protection Change for Enquiry Source to Walk-in Source*/
	    /*if(!isEmpty(channelPartner) && !isEmpty(brokerContact) && enq.isReferredByChannelPartner==='Partner'){
		    $(".hideDirectType").hide();
			$(".hideChannelPartnerType").show();
			$("#enquirySourceTextDiv").show();
		}else if(enq.isReferredByChannelPartner==='Direct' && !isEmpty(enq.walkInSource)){
			$(".hideChannelPartnerType").hide();
			if($("#isReferredByChannelPartnerInput").val()!="Direct"){
				isReferredChanged("D");
			}
			$(".hideDirectType").hide();$(".hideDirectType").show();
			$("#enquirySourceTextDiv").hide();
		}else if(enq.isReferredByChannelPartner==='Partner' && !isEmpty(enq.otherChannelPartner)){
			$(".hideDirectType").hide();
			$(".hideChannelPartnerType").show();
			$("#enquirySourceTextDiv").show();
	    }*/
		
		if(!isEmpty(channelPartner) && !isEmpty(brokerContact) && enq.walkInSource==='Channel Partner'){
		    $(".hideDirectType").hide();
			$(".hideChannelPartnerType").show();
			$("#enquirySourceTextDiv").show();
		}else if((enq.walkInSource==='Digital' || enq.walkInSource==='Exhibition' || enq.walkInSource==='Newspaper' || enq.walkInSource==='Hoarding' || enq.walkInSource==='Radio' || enq.walkInSource==='Word of mouth' 
			|| enq.walkInSource==='SMS' || enq.walkInSource==='Referral' || enq.walkInSource==='Godrej Employee' || enq.walkInSource==='Corporate' || enq.walkInSource==='Existing Customer' || enq.walkInSource==='Other BTL activities' || enq.walkInSource==='Affiliate Sales' || enq.walkInSource==='Telemarketing'	
				|| enq.walkInSource==='VDNB Referral' 
		) && !isEmpty(enq.walkInSource)){
			$(".hideChannelPartnerType").hide();
			if($("#isReferredByChannelPartnerInput").val()!="Direct"){
				isReferredChanged("D");
			}
			$(".hideDirectType").hide();/*$(".hideDirectType").show();*/
			$("#enquirySourceTextDiv").hide();
		}else if(enq.walkInSource==='Channel Partner' && !isEmpty(enq.otherChannelPartner)){
			$(".hideDirectType").hide();
			$(".hideChannelPartnerType").show();
			$("#enquirySourceTextDiv").show();
	    }
  }else{
	  $(".hideChannelPartnerType").show();
	  $(".hideDirectType").show();
	  $("#enquirySourceTextDiv").show();
  }
}
function isReferredChanged(cpHS){
	debugger;
	$("div.sourceCol").hide();
	$("#isReferredByChannelPartner"+cpHS).show();
	$(".isReferredByChannelPartner"+cpHS).removeAttr("disabled");
	$("#isReferredByChannelPartnerRadio"+cpHS).prop("checked",true);
	var propVal=$("#isReferredByChannelPartnerRadio"+cpHS).attr("propValue");
	$("#isReferredByChannelPartnerInput").val(propVal);
	
	
	if(cpHS=='CP'){
		$("#isReferredByChannelPartnerRadioD").prop("checked",false);
		$("#isReferredByChannelPartnerRadioO").prop("checked",false);
		//$(".isReferredByChannelPartnerD").attr("disabled","disabled");
		$(".isReferredByChannelPartnerO").attr("disabled","disabled");
	/*	$(".hideDirectType").hide();
		$(".hideChannelPartnerType").show();*/
	}else if(cpHS=='D'){
		$("#isReferredByChannelPartnerRadioCP").prop("checked",false);
		$("#isReferredByChannelPartnerRadioO").prop("checked",false);
		
		$(".isReferredByChannelPartnerCP").attr("disabled","disabled");
		$(".isReferredByChannelPartnerO").attr("disabled","disabled");
		/*$(".hideChannelPartnerType").hide();
		$(".hideDirectType").show();*/
	}else if(cpHS=='O'){
		$("#isReferredByChannelPartnerRadioD").prop("checked",false);
		$("#isReferredByChannelPartnerRadioCP").prop("checked",false);
		
		//$(".isReferredByChannelPartnerD").attr("disabled","disabled");
		$(".isReferredByChannelPartnerCP").attr("disabled","disabled");
		/*$(".hideDirectType").hide();
		$(".hideChannelPartnerType").show();*/
	}
}

/* END Auto fill address*/
function getChannelPartners(event,el){
	event.preventDefault();
	$("#brokerContact").empty();
    $("#channelPartnerName").val("");
	var text=$(el).val();
	
if(channelPartners.length>0){
    	
    	var partnerList = getMatchingTen(text);
    	filterChannelPartners(partnerList);
    }
    else{
    
    	if(text.length>=3){		
    		fetchAsyncData("getChannelPartnerList",text,"GET","loadChannelPartners");		
    	}else if(text.length==0){
    		channelPartnerArray=[];
    	}

    }
}

function getMatchingTen(word){
	if(word ==null){
		return;
	}
	var counter =0;
	var result = channelPartners.filter(function (partner){
		var matcher = word.replace(/ /g,"");
		matcher = matcher.toLowerCase();
		var partnerName = partner.name== null? "":partner.name.replace(/ /g,"").toLowerCase();
		var wordLength = matcher.length;
		var name = partnerName.substring(0,wordLength)
		/*var matchedName =partnerName.includes(matcher);*/
		/* Added By Satheesh Kyahtam
		 * Task: Search with Empanelment ID
		 * Date : 10th Jan 2023 */
		var partnerEmpanelment = partner.broker_Empanelment_ID__c== null? "":partner.broker_Empanelment_ID__c.replace(/ /g,"").toLowerCase();
		var wordLengthEmpanelment = matcher.length;
		var nameEmpanelment = partnerEmpanelment.substring(0,wordLengthEmpanelment)
		var matchedNameEmpanelment = nameEmpanelment==matcher;
		
		var matchedName = name==matcher;
		if(matchedName || matchedNameEmpanelment){
			counter++;
		}
		return (matchedName || matchedNameEmpanelment) && counter <11;
	});
	var includedValues =[];
	if(result ==null || result.length<10){
		includedValues = channelPartners.filter(function (partner){
			var matcher = word.replace(/ /g,"");
			matcher = matcher.toLowerCase();
			var partnerName = partner.name== null? "":partner.name.replace(/ /g,"").toLowerCase();
			var matchedName =partnerName.includes(matcher);
			
			/* Added By Satheesh Kyahtam
			 * Task: Search with Empanelment ID
			 * Date : 10th Jan 2023 */
			var partnerEmpanelment = partner.broker_Empanelment_ID__c== null? "":partner.broker_Empanelment_ID__c.replace(/ /g,"").toLowerCase();
			var matchedNameEmpanelment = partnerEmpanelment.includes(matcher);
			
			if((matchedName || matchedNameEmpanelment) && !result.includes(partner)){
				counter++;
			}
			return (matchedName || matchedNameEmpanelment) && counter <11 && !result.includes(partner);
		});
	}
	if(result ==null){
		result=[];
	}
	if(includedValues !=null && includedValues.length>0){
		result =  result.concat(includedValues);
	}
	/*var uniqueArray = result.filter((item,index) => result.indexOf(item) === index)
	return uniqueArray;*/
	return result;
}

function loadChannelPartners(resp){
	//debugger;
	var partnerList=resp.objectMap.channelPartnerList;
	/*alert(partnerList.length);*/
	channelPartnerArray=partnerList;
	refreshChannelPartnerList();
	$("#channelPartnerLoader").hide();
	$("#channelPartnerNameSearch").attr('readonly', false);

}
function filterChannelPartners(partnerList){
	channelPartnerArray=partnerList;
	refreshChannelPartnerList();
	$("#channelPartnerLoader").hide();
	$("#channelPartnerNameSearch").attr('readonly', false);
}
function refreshChannelPartnerList(){
	//+value.broker_Empanelment_ID__c
	/*$("#channelPartnerName").autocomplete({*/
	$("#channelPartnerNameSearch").autocomplete({
        source: function (request, response) {
            //data :: JSON list defined
            response($.map(channelPartnerArray, function (value, key) {
            	var empntID="";
            	if(value.broker_Empanelment_ID__c!=null)
            		empntID=" ("+value.broker_Empanelment_ID__c+")";
                 return {
//                     label: value.name,
                	 label: value.name+empntID,
                     value: value.sfid,
                     attr: value.channelPartnerId
                 }
             }));
        },
        select: function (event, el) {  
        	event.preventDefault();
        	//debugger;
        	/*fetchAsyncData("getBrokerContactByCPSfid",el.item.value,"GET","loadBrokerContacts");*/
        	$("#channelPartnerNameSearch").val(el.item.label);
        	$("#channelPartnerName").val(el.item.label);
        	$("#channelPartnerSfid").val(el.item.value);
        	$("#channelPartnerId").val(el.item.attr);
        	loadBrokerContacts();
        	loadBrokerContactsFOS();
            return false;
        }
    });

}
function refreshChannelPartners(channelPartners){
	
	/*$("#channelPartnerName").autocomplete({*/
	$("#channelPartnerNameSearch").autocomplete({
        source: function (request, response) {
            //data :: JSON list defined
            response($.map(channelPartners, function (value, key) {
                 return {
                     label: value.name,
                     value: value.sfid,
                     attr: value.channelPartnerId
                 }
             }));
        },
        select: function (event, el) {  
        	event.preventDefault();
        	//debugger;
        	/*fetchAsyncData("getBrokerContactByCPSfid",el.item.value,"GET","loadBrokerContacts");*/
        	$("#channelPartnerNameSearch").val(el.item.label);
        	$("#channelPartnerName").val(el.item.label);
        	$("#channelPartnerSfid").val(el.item.value);
        	$("#channelPartnerId").val(el.item.attr);
        	loadBrokerContacts();
        	loadBrokerContactsFOS();
            return false;
        }
    });

}

function loadBrokerContacts(){
	var channelPartner=$("#channelPartnerSfid").val();
	var resp=fetchData("getBrokerContactByCPSfid",channelPartner,"GET");
	var list=resp.objectMap.brokerList;
	var id="brokerContact";
	var firstName='';
	var lastName='';
	$("#"+id).empty();
	$("#"+id).append("<option value=''></option>" );
	$.each(list,function(index,object){
		//debugger
		firstName=object.firstName==null?'':object.firstName;
	    lastName=object.lastName==null?'':object.lastName;
		$("#"+id).append("<option value='"+object.sfid+"' id='brkCont"+object.sfid+"' idVal='"+object.contactId+"'>"+firstName+" "+lastName+" </option>" );
	});

}


var url=$("#contextPath").val();
function loadBrokerContactsFOS()
{
	$('#FOS_name_against_CP').empty();
	var txl_html="";
//	var fosURL = url+"/getFOSListAgainstBroker/0016F00003RQvYLQA1/satheesh";
	var fosURL = url+"/getFOSListAgainstBroker/"+$('#channelPartnerSfid').val();
	$.getJSON(fosURL, function (data) {
			txl_html="<option></option>"
				if($("#enquirysource_invite").val()!=null && $("#enquirysource_invite").val().length>3)
					{
						
					}
				else
					txl_html=txl_html+"<option value='Others'>**Not in the list**</option>";
		$.each(data.objectMap.risingStarList, function (index, value) {
			var fname="";
			var mobile="";
			if(value.firstName!=null && value.firstName.length>0)
				{
					fname=value.firstName+" ";
				}
			if(value.mobileNo!=null && value.mobileNo.length>0)
			{
				mobile="("+value.mobileNo+")";
			}
//			txl_html=txl_html+"<option value='"+value[index].sfid+"'>"+value[index].firstName+" "+value[index].lastName+"</option>";
			txl_html=txl_html+"<option value='"+value.sfid+"'>"+fname+value.lastName+mobile+"</option>";
		});
		
		$('#FOS_name_against_CP').append(txl_html);
		
	}).done(function() {
	});
}

function onchangeFOS(event,el){
	var val=$(el).val();
	//alert("CP FOS VAl"+val);
	if(val=="Others")
		{
			$('#cp_fos_name_div').show();
			$('#cp_fos_contact_no_div').show();
		}
	else
		{
			$('#cp_fos_name_div').hide();
			$('#cp_fos_contact_no_div').hide();
		}
}

function brokerContactChanged(event,el){
	var val=$(el).val();
	var brkContId=$("#brkCont"+val).attr('idVal');
	$("#brokerContactId").val(brkContId);
}
//$(document).ready(function(){
//	/* DOB date picker */
//	$(".ip-de").AnyPicker({
//		mode: "datetime",
//		//minValue: new Date(),
//		dateTimeFormat: "MMM yyyy",	
//		//maxValue: new Date("2031-01-01"),
//		//maxValue: new Date("2019-01-01"),
//		//maxValue: new Date("2031-01-01"),
//		
//		minValue: new Date(2019, 01),
//		maxValue: new Date(2030, 01)
//	
//			
//	});
//	/* END DOB date picker */
//});





/*Auto fill address*/
var autocomplete = {};
var autocompletesWraps = ['address','address2'];

/*var address_form = {sublocality_level_1:'long_name', sublocality_level_2:'long_name', street_address:'long_name', sublocality_level_3:'long_name', Street:'long_name', route: 'long_name',locality: 'long_name',country:'long_name',administrative_area_level_1: 'long_name', administrative_area_level_2: 'long_name',  postal_code: 'short_name' };
var address2_form = {sublocality_level_1:'long_name',sublocality_level_2:'long_name', street_address:'long_name', sublocality_level_3:'long_name', Street:'long_name', route: 'long_name',locality: 'long_name',country:'long_name',administrative_area_level_1: 'long_name', administrative_area_level_2: 'long_name',  postal_code: 'short_name' };*/


/*var address_form = 	{route: 'long_name',xyz:'',administrative_area_level_1:'long_name',sublocality_level_1:'long_name', sublocality_level_2:'long_name', locality: 'long_name',country:'long_name',administrative_area_level_1: 'long_name', administrative_area_level_2: 'long_name',  postal_code: 'short_name' };
var address2_form = {route: 'long_name',xyz:'',administrative_area_level_1:'long_name',sublocality_level_1:'long_name',sublocality_level_2:'long_name', locality: 'long_name',country:'long_name',administrative_area_level_1: 'long_name', administrative_area_level_2: 'long_name',  postal_code: 'short_name' };*/


var address_form = 	{xyz:'', street_number: 'long_name', route: 'long_name', sublocality_level_1:'long_name', sublocality_level_2:'long_name', sublocality_level_3:'long_name', locality: 'long_name',country:'long_name',administrative_area_level_1: 'long_name', administrative_area_level_2: 'long_name',  postal_code: 'short_name' };
var address2_form = {xyz:'', street_number: 'long_name', route: 'long_name', sublocality_level_1:'long_name', sublocality_level_2:'long_name', sublocality_level_3:'long_name', locality: 'long_name',country:'long_name',administrative_area_level_1: 'long_name', administrative_area_level_2: 'long_name',  postal_code: 'short_name' };

function initialize() {
    $.each(autocompletesWraps, function(index, name) {
    
          if($('#'+name).length == 0) {
                 return;
          }
          
          autocomplete[name] = new google.maps.places.Autocomplete($('#'+name+' .autocomplete')[0], { types: ['geocode','establishment'] });
          
          google.maps.event.addListener(autocomplete[name], 'place_changed', function() {
                 
                 var place = autocomplete[name].getPlace();
                 var form = eval(name+'_form');

                 if (name == "address") {
                        $('#reslat').val("");
                        $('#reslng').val("");
                        
                        
                        $('#reslat').val(place.geometry.location.lat());
                        $('#reslng').val(place.geometry.location.lng());
                 } else if (name == "address2") {
                        $('#officelat').val("");
                        $('#officelng').val("");
                        
                        
                        $('#officelat').val(place.geometry.location.lat());
                        $('#officelng').val(place.geometry.location.lng());
                 }


                 for (var component in form) {
                        
                        $('#'+name+' .'+component).val('');
                        $('#'+name+' .'+component).attr('disabled', false);
                        $('#'+name+' .'+component).addClass('hasVal');
                 }
                 
                 $('#'+name+ ' .autocomplete').val('');         
                 
                 $('#'+name+ ' .autocomplete').val(place.name);
                 
                 /*New code*/
                 var placeVar = '';
                 var routeVar = '';
                 var sublocality_level_2Var = '';
                 var sublocality_level_3Var = '';
                 var sublocality_level_1Var = '';
                 
                 var street_numberVar = '';
                 var neighborhoodVar = '';
                 /*END New Code*/
                
                 
                 for (var i = 0; i < place.address_components.length; i++) {
                        var addressType = place.address_components[i].types[0];
                        
                        if (typeof form[addressType] !== 'undefined') {
                              placeVar = place.name;
                              
                              if (addressType == "route"){
                                     routeVar = place.address_components[i][form[addressType]];
                                     if (neighborhoodVar != routeVar && street_numberVar != routeVar &&            placeVar !=  routeVar && sublocality_level_2Var != routeVar && sublocality_level_3Var != routeVar && sublocality_level_1Var != routeVar) {
                                            $('#'+name+ ' .autocomplete').val($('#'+name+ ' .autocomplete').val()+', '+place.address_components[i][form[addressType]]);
                                     }
                              } 
                              
                              if (addressType == "sublocality_level_2"){
                                     sublocality_level_2Var = place.address_components[i][form[addressType]];
                                     if (neighborhoodVar != sublocality_level_2Var && street_numberVar != sublocality_level_2Var &&         routeVar != sublocality_level_2Var && placeVar != sublocality_level_2Var &&  sublocality_level_3Var != sublocality_level_2Var && sublocality_level_1Var != sublocality_level_2Var) {
                                            $('#'+name+ ' .autocomplete').val($('#'+name+ ' .autocomplete').val()+', '+place.address_components[i][form[addressType]]);
                                     }
                              }
                              
                              if (addressType == "sublocality_level_3"){
                                     sublocality_level_3Var = place.address_components[i][form[addressType]];
                                     if (neighborhoodVar != sublocality_level_3Var && street_numberVar != sublocality_level_3Var &&   routeVar != sublocality_level_3Var && placeVar != sublocality_level_3Var &&  sublocality_level_2Var != sublocality_level_3Var && sublocality_level_1Var != sublocality_level_3Var) {
                                            $('#'+name+ ' .autocomplete').val($('#'+name+ ' .autocomplete').val()+', '+place.address_components[i][form[addressType]]);
                                     }
                              } 
                              
                              if (addressType == "sublocality_level_1"){
                                     sublocality_level_1Var = place.address_components[i][form[addressType]];
                                     if (neighborhoodVar != sublocality_level_1Var && street_numberVar != sublocality_level_1Var &&   routeVar != sublocality_level_1Var && placeVar != sublocality_level_1Var &&  sublocality_level_2Var != sublocality_level_1Var && sublocality_level_3Var != sublocality_level_1Var) {
                                            $('#'+name+ ' .autocomplete').val($('#'+name+ ' .autocomplete').val()+', '+place.address_components[i][form[addressType]]);
                                     }
                              } 
                              
                              if (addressType == "street_number"){
                                     street_numberVar = place.address_components[i][form[addressType]];
                                     if ( neighborhoodVar != street_numberVar && routeVar != street_numberVar && placeVar != street_numberVar &&  sublocality_level_1Var  != street_numberVar && sublocality_level_2Var != street_numberVar && sublocality_level_3Var != street_numberVar) {
                                            $('#'+name+ ' .autocomplete').val($('#'+name+ ' .autocomplete').val()+', '+place.address_components[i][form[addressType]]);
                                     }
                              }
                              
                              if (addressType == "neighborhood"){
                                     neighborhoodVar = place.address_components[i][form[addressType]];
                                     if ( street_numberVar != neighborhoodVar && routeVar != neighborhoodVar && placeVar != neighborhoodVar &&  sublocality_level_1Var  != neighborhoodVar && sublocality_level_2Var != neighborhoodVar && sublocality_level_3Var != neighborhoodVar) {
                                            $('#'+name+ ' .autocomplete').val($('#'+name+ ' .autocomplete').val()+', '+place.address_components[i][form[addressType]]);
                                     }
                              }
                        
                              var val = place.address_components[i][form[addressType]];
                              $('#' +name+ '.'+addressType).val(val);
                              
                              var val = place.address_components[i][form[addressType]];
                              $('#'+name+' .'+addressType).val(val);
                              
                              /* Added by Satheesh Kyatham
                               * Task : Pincode field Mandatory whenever select/enter the india's location 
                               * Date : 28-07-2022 
                               */
                              if (addressType == "country"){
	          					if(place.address_components[i][form[addressType]]==="India")
	                          	  {
	                          	  	$('.pincode_strng').show();
	                          	  	$('#pinCode').addClass('requiredField');
	                          	  }
	          					else
	          						{
	          							$('.pincode_strng').hide();
			      		         	  	$('#pinCode').removeClass("requiredField");
			      		         	  	$('#pinCode').removeClass("errorinput");
			      		         	 
	          						}
          					}
                        }
                 }
          });
    });
}

/*function checkLength(el) {
	  if (el.value.length != 6) {
	    alert("length must be exactly 6 characters")
	  }
	}
*/
/*function initialize() {
	
	

	$.each(autocompletesWraps, function(index, name) {
	
		if($('#'+name).length == 0) {
			return;
		}
		 
		autocomplete[name] = new google.maps.places.Autocomplete($('#'+name+' .autocomplete')[0], { types: ['geocode','establishment'] });
		
		//var subLocNew = '';
		
		google.maps.event.addListener(autocomplete[name], 'place_changed', function() {
			
			var place = autocomplete[name].getPlace();
			var form = eval(name+'_form');

			if (name == "address") {
				$('#reslat').val("");
				$('#reslng').val("");
				
				
				$('#reslat').val(place.geometry.location.lat());
				$('#reslng').val(place.geometry.location.lng());
			} else if (name == "address2") {
				$('#officelat').val("");
				$('#officelng').val("");
				
				
				$('#officelat').val(place.geometry.location.lat());
				$('#officelng').val(place.geometry.location.lng());
			}


			for (var component in form) {
				
				//subLocNew + 
				
				if (component == 'street_number'){
					alert ("Test ::: " + subLocNew + component);
					
				}
				
				
				//console.log ($('#'+name+' .'+component).val(''));
				
				if (component == 'xyz'){
					alert ("place.name ::: " + place.name);
				}
				
				
				
				
				$('#'+name+' .'+component).val('');
				$('#'+name+' .'+component).attr('disabled', false);
				$('#'+name+' .'+component).addClass('hasVal');
			}
			
			$('#'+name+ ' .autocomplete').val('');		
			
			$('#'+name+ ' .autocomplete').val(place.name);
			
			
			for (var i = 0; i < place.address_components.length; i++) {
				var addressType = place.address_components[i].types[0];
				if (typeof form[addressType] !== 'undefined') {
					
					
					alert ("Place Name ::: " + place.name);
					
					
					if (addressType == "locality"){
						alert ("locality ::: " + place.address_components[i][form[addressType]]);
					}
					
					if (addressType == "sublocality"){
						alert ("sublocality ::: " + place.address_components[i][form[addressType]]);
					}
					
					if (addressType == "postal_code"){
						alert ("postal_code ::: " + place.address_components[i][form[addressType]]);
					}
					
					if (addressType == "country"){
						alert ("country ::: " + place.address_components[i][form[addressType]]);
					}
					
					if (addressType == "administrative_area_level_1"){
						alert ("administrative_area_level_1 ::: " + place.address_components[i][form[addressType]]);
					}
					
					if (addressType == "administrative_area_level_2"){
						alert ("administrative_area_level_2 ::: " + place.address_components[i][form[addressType]]);
					}
					
					if (addressType == "administrative_area_level_3"){
						alert ("administrative_area_level_3 ::: " + place.address_components[i][form[addressType]]);
					}
					
					
					
					if (addressType == "route"){
					//subLocNew + place.address_components[i][form[addressType]];
								
						alert ("route ::: " + place.address_components[i][form[addressType]]);
						
						$('#'+name+ ' .autocomplete').val(place.address_components[i][form[addressType]]);
						//$('#'+name+ ' .autocomplete').val(', '+place.address_components[i][form[addressType]]);
						
						
						//$('#comboAdd').append(place.address_components[i][form[addressType]] + ',');
						
					} 
					if (addressType == "sublocality_level_2"){
					//subLocNew + place.address_components[i][form[addressType]];
						
						
						alert ("sub2 ::: " + place.address_components[i][form[addressType]]);
					
						$('#'+name+ ' .autocomplete').val($('#'+name+ ' .autocomplete').val()+', '+place.address_components[i][form[addressType]]);
					
					
					//$('#comboAdd').append(place.address_components[i][form[addressType]] + ',');
					}
					if (addressType == "sublocality_level_3"){
						alert ("sublocality_level_3" + place.address_components[i][form[addressType]]);
						
						$('#'+name+ ' .autocomplete').val($('#'+name+ ' .autocomplete').val()+', '+place.address_components[i][form[addressType]]);
						
						//$('#comboAdd').append(place.address_components[i][form[addressType]] + ',');
						
					} if (addressType == "sublocality_level_1"){
						
						alert ("sublocality_level_1" + place.address_components[i][form[addressType]]);
						
						$('#'+name+ ' .autocomplete').val($('#'+name+ ' .autocomplete').val()+', '+place.address_components[i][form[addressType]]);
					} 
					
					
					
				
					var val = place.address_components[i][form[addressType]];
					$('#' +name+ '.'+addressType).val(val);
					 
				
					
					var val = place.address_components[i][form[addressType]];
					$('#'+name+' .'+addressType).val(val);
					//console.log (val);
				}
			}
		});
	});
}*/
 /* Referred by added on Enquiry page, on select of walk-in source as referral -  
	* Change By Satheesh Kyatham- 25-12-2019
	* Request From - Prakash Idnani*/
		/*  Start  */
function onSelectWalkinSrcReferral(event,el)
{
	$('#referral_godrej_employee_select').hide();
	$("#other_btl_activities_select").hide();
	$(".referred_by_name").hide();
	$(".hideChannelPartnerType").hide();
	$('#referral_existing_resale_cust').hide();
	$('#referral_godrej_employee_select').hide();
	$('#Loyality_existing_resale_cust').hide();
	$("#godrej_group_employee_Walkin_cust").hide();
		var val=$(el).val();
		if(val=="Referral")
			{
				$(".re-purchase_name_div").hide();
				$('.referred_by_name').show();
				$('.referred_by_name_hide').hide();
				$("#isReferredByChannelPartnerCP").hide();
				$("#hiddenEnquiryTypeOTP").val('D');
				$("#hiddenEnquiryType").val('D');
				$('#referral_lookup_div').hide();
			}
		else if(val=="Channel Partner")
			{
				$(".re-purchase_name_div").hide();
				$("#isReferredByChannelPartnerCP").show();
				$(".isReferredByChannelPartnerCP").removeAttr("disabled");
				$("#hiddenEnquiryTypeOTP").val('CP');
				$("#hiddenEnquiryType").val('CP');
				$(".hideChannelPartnerType").show();
			}
		else if(val=="Other BTL activities")
			{
				$(".re-purchase_name_div").hide();
				$("#hiddenEnquiryTypeOTP").val('D');
				$("#hiddenEnquiryType").val('D');
				$("#other_btl_activities_select").show();
				$("#isReferredByChannelPartnerCP").hide();
			}
		else if(val=="Loyalty/Repurchase")
			{
				$("#other_btl_activities_select").hide();
				$("#isReferredByChannelPartnerCP").hide();
				$(".hideChannelPartnerType").hide();
				$(".re-purchase_name_div").show();
				$("#isReferredByChannelPartnerInput").val("Direct");
				$("#hiddenEnquiryTypeOTP").val('D');
			}
		else if(val=="Godrej Employee")
		{
			$("#other_btl_activities_select").hide();
			$("#isReferredByChannelPartnerCP").hide();
			$(".hideChannelPartnerType").hide();
			$(".re-purchase_name_div").hide();
			$("#isReferredByChannelPartnerInput").val("Direct");
			$("#hiddenEnquiryTypeOTP").val('D');
			$("#godrej_group_employee_Walkin_cust").show();
		}
		else
			{
				$(".re-purchase_name_div").hide();
				$('.referred_by_name').hide();
				$("#isReferredByChannelPartnerCP").hide();
				$("#hiddenEnquiryTypeOTP").val('D');
			}
		//var brkContId=$("#brkCont"+val).attr('idVal');
		//$("#brokerContactId").val(brkContId);
	}

function onSelectWalkinSrcReferralInviteCode(event,val)
{
	$('#referral_godrej_employee_select').hide();
	$("#other_btl_activities_select").hide();
	$(".referred_by_name").hide();
	$(".hideChannelPartnerType").hide();
	$('#referral_existing_resale_cust').hide();
	$('#referral_godrej_employee_select').hide();
	$('#Loyality_existing_resale_cust').hide();
	$("#godrej_group_employee_Walkin_cust").hide();
		if(val=="Referral")
			{
				$(".re-purchase_name_div").hide();
				$('.referred_by_name').show();
				$('.referred_by_name_hide').hide();
				$("#isReferredByChannelPartnerCP").hide();
				$("#hiddenEnquiryTypeOTP").val('D');
				$("#hiddenEnquiryType").val('D');
				$('#referral_lookup_div').hide();
			}
		else if(val=="Channel Partner")
			{
				$(".re-purchase_name_div").hide();
				$("#isReferredByChannelPartnerCP").show();
				$(".isReferredByChannelPartnerCP").removeAttr("disabled");
				$("#hiddenEnquiryTypeOTP").val('CP');
				$("#hiddenEnquiryType").val('CP');
				$(".hideChannelPartnerType").show();
			}
		else if(val=="Other BTL activities")
			{
				$(".re-purchase_name_div").hide();
				$("#hiddenEnquiryTypeOTP").val('D');
				$("#hiddenEnquiryType").val('D');
				$("#other_btl_activities_select").show();
				$("#isReferredByChannelPartnerCP").hide();
			}
		else if(val=="Loyalty/Repurchase")
			{
				$("#other_btl_activities_select").hide();
				$("#isReferredByChannelPartnerCP").hide();
				$(".hideChannelPartnerType").hide();
				$(".re-purchase_name_div").show();
				$("#isReferredByChannelPartnerInput").val("Direct");
				$("#hiddenEnquiryTypeOTP").val('D');
			}
		else if(val=="Godrej Employee")
		{
			$("#other_btl_activities_select").hide();
			$("#isReferredByChannelPartnerCP").hide();
			$(".hideChannelPartnerType").hide();
			$(".re-purchase_name_div").hide();
			$("#isReferredByChannelPartnerInput").val("Direct");
			$("#hiddenEnquiryTypeOTP").val('D');
			$("#godrej_group_employee_Walkin_cust").show();
		}
		else
			{
				$(".re-purchase_name_div").hide();
				$('.referred_by_name').hide();
				$("#isReferredByChannelPartnerCP").hide();
				$("#hiddenEnquiryTypeOTP").val('D');
			}
		//var brkContId=$("#brkCont"+val).attr('idVal');
		//$("#brokerContactId").val(brkContId);
	}

function onSelectReferralType(event,el)
{
		var val=$(el).val();
		//alert("1577:="+val);
		$('#referral_lookup_div').hide();
		if(val=="Group Employee")//"Booked/ Existing Client"
			{
//				$('#referral_lookup_div').show();
				$('#referral_existing_resale_cust').hide();
				$('#referral_godrej_employee_select').show();
			}
		else if(val=="Booked/ Existing Client")
			{
				//alert("Alreday Customer*****");
				$('#referral_lookup_div').show();
				$('#referral_existing_resale_cust').hide();
				$('#referral_godrej_employee_select').hide();
			}
		else
			{
//				$('#referral_lookup_div').hide();
				$('#referral_existing_resale_cust').show();
				$('#referral_godrej_employee_select').hide();
				
			}
}

function onSelectLoyaltyRepurchase(event,el)
{
	
	//$("#loyalty_lookup_div").hide();
		var val=$(el).val();
		if(val=="Existing Customer")
		{
			$("#loyalty_lookup_div").show();
			$("#Loyality_existing_resale_cust").hide();
		}
		else
			{
			$('#Loyality_existing_resale_cust').show();
			$("#loyalty_lookup_div").hide();
			}
		/*if(val=="Group Employee")
			{
				$('#Loyality_existing_resale_cust').hide();
				$('#referral_godrej_employee_select').show();
			}
		else
			{
				$('#referral_existing_resale_cust').show();
				$('#referral_godrej_employee_select').hide();
				
			}*/
}

/*  END  */
function generateOTP(no) {
	
	var cpdirectname="";
	var cpvalue="";
	var referralName="";
	var referralPAN="";
	if($("#hiddenEnquiryTypeOTP").val()=="CP" && ($("#FOS_name_against_CP").val() !=null || $("#FOS_name_against_CP_sfid").val() !=null))
		{
			cpdirectname = "Channel Partner ("+$("#channelPartnerName").val()+")";
			cpvalue = $("#channelPartnerName").val();
		}
	else if($("#hiddenEnquiryTypeOTP").val()=="D")
		{
			cpdirectname = "Direct ("+$("#walkInSource").val()+")";
			if($("#walkInSource").val()=="Referral")
				{
					//cpvalue = $("#walkInSourceReferralID").val();
				 if($("#walkInSourceReferralID").val()=="Group Employee")
					 {
					 	cpvalue = $("#employee_Referral_id").val();//employee_Company_name_id//employee_mobile_id
					 	//cpvalue = $("#employee_Referral_id").val();
					 }
				 else if($("#walkInSourceReferralID").val()=="Booked/ Existing Client")
					 {
					 	cpvalue = $("#contactreferral_id").val();
//					 	cpvalue = $("#referral_Name_id").val();
					 }
				 else
					 {
					 	if($("#referral_Name_id").val().length>0 && $("#referral_Project_Name_id").val().length>0 && $("#referral_Mobile_No_id").val().length>0 && $("#referral_Email_ID_id").val().length>0)
					 		cpvalue=$("#referral_Name_id").val();
					 }
					//referralPAN = $("#input_pan_mobile").val();
				}
			else if($("#walkInSource").val()=="Loyalty/Repurchase")
				{
				if($("#walkInSourceloyltyID").val()=="Existing Customer")
				 {
				 	cpvalue = $("#contactloyalty_id").val();
//				 	cpvalue = $("#referral_Name_id").val();
				 }
				else if($("#walkInSourceloyltyID").val().length>0 && $("#loyalty_Customer_Name_id").val().length>0 && $("#loyalty_Customer_Project_Name_id").val().length>0 && $("#loyalty_Customer_Mobile_No_id").val().length>0 && $("#loyalty_Customer_Email_ID_id").val().length>0)
						{
							cpvalue=$("#loyalty_Customer_Name_id").val();
						}	
				}
			else if($("#walkInSource").val()=="Other BTL activities")
			{
				if($("#bTL_Walk_In_Source_id").val().length>0 && $("#name_of_Corporate_society_bank_BTL_id").val().length>0)
					{
						cpvalue=$("#bTL_Walk_In_Source_id").val();
					}
			}
			else if($("#walkInSource").val()=="Godrej Employee")
			{
				cpvalue=$("#godrej_group_employee_Walkin_option").val();
			}
			else
				{
					cpvalue = $("#walkInSource").val();
				}
		}
	else 
		{
			cpdirectname = "Channel Partner ("+$("#otherChannelPartnerName").val()+")";
			if($("#otherChannelPartnerName").val().length==0 || $("#otherChannelPartnerMobileNo").val().length==0)
				cpvalue = "";
			else
				cpvalue = $("#otherChannelPartnerName").val();
		}
//	if(cpvalue.trim().length<=4 || referralPAN.trim().length<=4 || $("#contactreferral_id").val().trim().length<18)
	if(cpvalue.trim().length<=4)
		{
		//alert($("#contactreferral_id").val());
			alert("kindly enter mandatory fields");
		}
	else{
		$("#otpInputColDiv").hide();
		var url=$("#contextPath").val();
			if($("#hiddenMobileNo").val()!="")
				{
				var countrycode = $("#countryCode").val();
					$.get(url+"/getdetailsCountry", {
						"countryCode" : countrycode,
						"mobileno" : $("#hiddenMobileNo").val(),
						"cpdirectname" : cpdirectname,
						"projectsfid":$('.projectSfid').val(),
					}, function(data) {
						console.log(data);
					});
					/*$('.otpColCnt .square_btn span').text('Resend OTP');*/
					$('.filterCol .otpInput_btn_Div span').text('Resend Access Code');
					
					var timeLeft = 10; 
					var elem = document.getElementById('30_secnd_timer_div');
					var timerId = setInterval(countdown, 1000);

					function countdown() {
					    if (timeLeft == -1) {
					        clearTimeout(timerId);
					        callEnableDiv();
					    } else { 
					        elem.innerHTML = "Receive an OTP shortly, or you can resend the OTP within <b>" + timeLeft + '</b> seconds via <i class="fa fa-comment" style="font-size: 18px; color: #656565; padding-left: 5px;"></i> SMS, a <i class="fa fa-phone" style="font-size: 18px; color: #004ad5; padding-left: 5px;"></i> Phone call, or <i class="fa fa-whatsapp" style="font-size: 18px; color: #00bd22; padding-left: 5px;"></i> WhatsApp';
					        timeLeft--;
					    }
					}

					function callEnableDiv() {
					   // alert("Hi");
						$("#30_secnd_timer_div").hide();
					    $("#resendotpInputColDiv").show();
					    $("#alternativeMethods").show();
					}
				}
			else
				{
					alert("Enter Mobile No.");
				}
		}
}


function reSendOTP(no) {
	var cpdirectname="";
	var cpvalue="";
		/*if($("#hiddenEnquiryType").val()=="CP")
		{
			cpdirectname = "Channel Partner ("+$("#channelPartnerName").val()+")";
			cpvalue = $("#channelPartnerName").val();
		}
	else if($("#hiddenEnquiryType").val()=="D")
		{
			cpdirectname = "Direct ("+$("#walkInSource").val()+")";
			if($("#walkInSource").val()=="Referral")
			{
				cpvalue = $("#walkInSourceReferralID").val();
			}
		else
			{
				cpvalue = $("#walkInSource").val();
			}
		}
	else 
		{
			cpdirectname = "Channel Partner ("+$("#otherChannelPartnerName").val()+")";
			if($("#otherChannelPartnerName").val().length==0 || $("#otherChannelPartnerMobileNo").val().length==0)
				cpvalue = "";
			else
				cpvalue = $("#otherChannelPartnerName").val();
		}*/
	if($("#hiddenEnquiryTypeOTP").val()=="CP" && $("#FOS_name_against_CP").val())
	{
		cpdirectname = "Channel Partner ("+$("#channelPartnerName").val()+")";
		cpvalue = $("#channelPartnerName").val();
	}
else if($("#hiddenEnquiryTypeOTP").val()=="D")
	{
		cpdirectname = "Direct ("+$("#walkInSource").val()+")";
		if($("#walkInSource").val()=="Referral")
			{
				//cpvalue = $("#walkInSourceReferralID").val();
			 if($("#walkInSourceReferralID").val()=="Group Employee")
				 {
				 	cpvalue = $("#employee_Referral_id").val();//employee_Company_name_id//employee_mobile_id
				 	//cpvalue = $("#employee_Referral_id").val();
				 }
			 else if($("#walkInSourceReferralID").val()=="Booked/ Existing Client")
				 {
				 	cpvalue = $("#contactreferral_id").val();
//				 	cpvalue = $("#referral_Name_id").val();
				 }
			 else
				 {
				 	if($("#referral_Name_id").val().length>0 && $("#referral_Project_Name_id").val().length>0 && $("#referral_Mobile_No_id").val().length>0 && $("#referral_Email_ID_id").val().length>0)
				 		cpvalue=$("#referral_Name_id").val();
				 }
				//referralPAN = $("#input_pan_mobile").val();
			}
			else if($("#walkInSource").val()=="Loyalty/Repurchase")
				{
					if($("#walkInSourceloyltyID").val().length>0 && $("#loyalty_Customer_Name_id").val().length>0 && $("#loyalty_Customer_Project_Name_id").val().length>0 && $("#loyalty_Customer_Mobile_No_id").val().length>0 && $("#loyalty_Customer_Email_ID_id").val().length>0)
						{
							cpvalue=$("#loyalty_Customer_Name_id").val();
						}	
				}
			else if($("#walkInSource").val()=="Other BTL activities")
			{
				if($("#bTL_Walk_In_Source_id").val().length>0 && $("#name_of_Corporate_society_bank_BTL_id").val().length>0)
					{
						cpvalue=$("#bTL_Walk_In_Source_id").val();
					}
			}
			else if($("#walkInSource").val()=="Group Employee")
				{
					cpvalue=$("#godrej_group_employee_Walkin_option").val();
				}
			else
				{
					cpvalue = $("#walkInSource").val();
				}
			}
		else 
			{
				cpdirectname = "Channel Partner ("+$("#otherChannelPartnerName").val()+")";
				if($("#otherChannelPartnerName").val().length==0 || $("#otherChannelPartnerMobileNo").val().length==0)
					cpvalue = "";
				else
					cpvalue = $("#otherChannelPartnerName").val();
			}
	if(cpvalue.trim().length<=4)
		{
			alert("kindly enter mandatory fields");
		}
	else
		{
	
		var url=$("#contextPath").val();
		if($("#hiddenMobileNo").val()!="")
			{
			var countrycode = $("#countryCode").val();
				$.get(url+"/getdetailsCountry", {
					"countryCode" : countrycode,
					"mobileno" : $("#hiddenMobileNo").val(),
					"cpdirectname" : cpdirectname,
					"projectsfid":$('.projectSfid').val(),
				}, function(data) {
					console.log(data);
				});
				/*$('.otpColCnt .square_btn span').text('Resend OTP');*/
				$('.filterCol .otpInput_btn_Div span').text('Resend Access Code');
			}
		else
			{
				alert("Enter Mobile No.");
			}
		}
}
function otpvalidate(e) {

	if ($(e).val().length == 6) {
		//Validate OTP
		validateOTP(e);
		//$(".errorOTP").text("Valid");
		//alert($('#otp_verify').val());
		//_search_data($('#mobileno').val(),encStr);
		
		
	} else {
		//alert("Enter valid no");	
		$(".errorOTP").text("Invalid OTP");
		$("#respo").val("Invalid");
		$('#getEnquiry_search_btn').hide();
		$('#tab_offline_enq').hide();
		//errorOTP

	}
}
function validateOTP(e) {
	var otp_verify = $(e).val();
	var url=$("#contextPath").val();
	if($("#hiddenMobileNo").val()!="")
			{
		$.get(url+"/getotpvalid", {
			"mobileno" : $("#hiddenMobileNo").val(),
			"OTP" : otp_verify
		}, function(data) {
			if (data.otp == undefined) {
				$(".errorOTP").text("Invalid OTP");
				$("#respo").val("Invalid");
				$('#nextInputColDiv').hide();
				
			} else {
				$(".errorOTP").text("Valid");
				$("#respo").val("Valid");
				$('#getEnquiry_search_btn').show();
				$(".getEnquiry_btn").removeAttr("disabled");
				$('#nextInputColDiv').show();
				//$('#tab_offline_enq').show();
			}
		});
		}
}



function verifyNext()
{
	//alert($("#walkInSource").val());
	$(".referred_by_group_emp").hide();
	$('#walkInSourceOTP').val($("#walkInSource").val());
	$("#walkInSourceOTP").addClass('disableInputs');
	if($("#hiddenEnquiryTypeOTP").val()=='CP'){
		$("#isReferredByChannelPartnerRadioOTPCP").prop("checked",true);
		//$(".isReferredByChannelPartnerFlag_class").val('CP')
		
		$("#hide_isReferredByChannelPartnerFlag").show();
		$(".hideDirectTypeOTP").hide();
		$(".hideChannelPartnerTypeOTP").show();
		$("#enquirySourceTextDivOTP").show();
		$("#channelPartnerNameSearchOTP").val($("#channelPartnerNameSearch").val());
		$('#channelPartnerNameOTP').val($("#channelPartnerName").val());
		$('#channelPartnerSfidOTP').val($("#channelPartnerSfid").val());
		$('#channelPartnerIdOTP').val($("#channelPartnerId").val());
		//alert($("#isReferredByChannelPartnerInput").val());
//		$('#isReferredByChannelPartnerInputOTP').val($("#isReferredByChannelPartnerInput").val());
		$('#isReferredByChannelPartnerInputOTP').val("Partner");
		
		$("#channelPartnerNameSearchOTP").addClass('disableInputs');
		$("#isReferredByChannelPartnerRadioOTPCP").addClass('disableInputs');
		
		$('#cp_fos_name_OTP_id').val($("#cp_fos_name_id").val());
		$("#cp_fos_name_OTP_id").addClass('disableInputs');
		$('#cp_fos_contact_no_OTP_id').val($("#cp_fos_contact_no_id").val());
		$("#cp_fos_contact_no_OTP_id").addClass('disableInputs');
		
		$(".referred_by_group_emp").hide();
		$("#other_btl_activities_selectOTP").hide();
//		$("#isReferredByChannelPartnerInput").val("Partner");
		
		$("#FOS_name_against_CP_div_OTP").show()
		if($("#FOS_name_against_CP_sfid").val()!=null && $("#FOS_name_against_CP_sfid").val().length>0)
			{
				$("#FOS_name_against_CP_OTP").val($("#FOS_name_against_CP_sfid").val())
				$("#FOS_name_against_CP_OTP").addClass('disableInputs');
			}
		else
			{
				$("#FOS_name_against_CP_OTP").val($("#FOS_name_against_CP").val())
				$("#FOS_name_against_CP_OTP").addClass('disableInputs');
			}
		
	}else if($("#hiddenEnquiryTypeOTP").val()=='D'){
		//$("#hide_isReferredByChannelPartnerFlag").hide();
		$("#isReferredByChannelPartnerRadioOTPD").prop("checked",true);
		$("#isReferredByChannelPartnerRadioOTPCP").prop("checked",false);
		$('#isReferredByChannelPartnerInputOTP').val("Direct");
		//$(".isReferredByChannelPartnerFlag_class").val('D')
		$(".hideChannelPartnerTypeOTP").hide();
		$("#enquirySourceTextDivOTP").hide();
		if($("#isReferredByChannelPartnerInput").val()!="Direct"){
			isReferredChanged("D");
		}
		$(".hideDirectTypeOTP").hide();/*$(".hideDirectType").show();*/
		//$("#enquirySourceTextDivOTP").hide();
		$('#walkInSourceOTP').val($("#walkInSource").val());
		if($("#referredbyId").val().length>0)
			$('#referredbyIdOTP').val($("#referredbyId").val());
		else
			$('#referredbyIdOTP').val($("#contactreferral_name").val());
		
		$('#walkInSourceReferralIDOTP').val($("#walkInSourceReferralID").val());
		$("#walkInSourceOTP").addClass('disableInputs');
		$("#referredbyIdOTP").addClass('disableInputs');
		$("#walkInSourceReferralIDOTP").addClass('disableInputs');
		$('#isReferredByChannelPartnerInputOTP').val($("#isReferredByChannelPartnerInput").val());
		
		$('#contactreferral_idOTP').val($("#contactreferral_id").val());
		$("#contactreferral_idOTP").addClass('disableInputs');
		$('#contactloyalty_idOTP').val($("#contactloyalty_id").val());
		$("#contactloyalty_idOTP").addClass('disableInputs');
		
		$('#employee_Referral_idOTP').val($("#employee_Referral_id").val());
		$("#employee_Referral_idOTP").addClass('disableInputs');
		$('#employee_Company_name_idOTP').val($("#employee_Company_name_id").val());
		$("#employee_Company_name_idOTP").addClass('disableInputs');
		$('#employee_mobile_idOTP').val($("#employee_mobile_id").val());
		$("#employee_mobile_idOTP").addClass('disableInputs');
		if($("#walkInSource").val()=="Other BTL activities")
		{
			$("#other_btl_activities_selectOTP").show();
			$("#other_btl_activities_selectOTP").addClass('disableInputs');
			$("#bTL_Walk_In_Source_idOTP").val($("#bTL_Walk_In_Source_id").val());
			$("#name_of_Corporate_society_bank_BTL_idOTP").val($("#name_of_Corporate_society_bank_BTL_id").val());
			$("#name_of_Corporate_society_bank_BTL_idOTP").addClass('disableInputs');
			$("#name_of_Corporate_society_bank_BTL_idOTP").addClass('disableInputs');
			$("#name_of_Corporate_society_bank_BTL_idOTP").val($("#name_of_Corporate_society_bank_BTL_id").val());
		}
		$("#godrej_group_employee_Walkin_custOTP").hide();
		if($("#walkInSource").val()=="Godrej Employee")
			{
				$("#godrej_group_employee_Walkin_custOTP").show();
				$("#godrej_group_employee_Walkin_custOTP").addClass('disableInputs');
				$("#godrej_group_employee_Walkin_optionOTP").val($("#godrej_group_employee_Walkin_option").val());
				$("#godrej_group_employee_Walkin_optionOTP").addClass('disableInputs');
			}
		/*if($("#walkInSourceReferralID").val()=="Group Employee")
		{
			$('#referral_lookup_div').hide();
			$(".referred_by_group_emp").show();
		}
		else
		{
			$('#referral_lookup_div').show();
			$(".referred_by_group_emp").hide();
			
		}*/
		$(".re-purchase_name_OTP_div").hide();
		if($("#walkInSource").val()=="Loyalty/Repurchase")
			{
				
			$('#walkInSourceloyltyIDOTP').val($("#walkInSourceloyltyID").val());
			$("#walkInSourceloyltyIDOTP").addClass('disableInputs');
			$(".re-purchase_name_OTP_div").show();	
				if($("#walkInSourceloyltyID").val()=="Existing Customer")
					{
						$(".referred_by_name").show();
					}
				else
					{
						$('#referral_existing_resale_custOTP').hide();
						$('#referral_existing_resale_cust').hide();
						$('#Loyality_existing_resale_custOTP').show();
						$('#loyalty_Customer_Name_idOTP').val($("#loyalty_Customer_Name_id").val());
						$("#loyalty_Customer_Name_idOTP").addClass('disableInputs');
						$('#loyalty_Customer_Project_Name_idOTP').val($("#loyalty_Customer_Project_Name_id").val());
						$("#loyalty_Customer_Project_Name_idOTP").addClass('disableInputs');	
						$('#loyalty_Customer_Mobile_No_idOTP').val($("#loyalty_Customer_Mobile_No_id").val());
						$("#loyalty_Customer_Mobile_No_idOTP").addClass('disableInputs');	
						$('#loyalty_Customer_Email_ID_idOTP').val($("#loyalty_Customer_Email_ID_id").val());
						$("#loyalty_Customer_Email_ID_idOTP").addClass('disableInputs');	
					}
			}
		if($("#walkInSource").val()=="Referral")
		{
			if($("#walkInSourceReferralID").val()=="Group Employee")
				{
					$('#referral_existing_resale_custOTP').hide();
					$(".referred_by_group_emp").show();
					$('#employee_Referral_idOTP').val($("#employee_Referral_id").val());
					$("#employee_Referral_idOTP").addClass('disableInputs');
					$('#employee_Company_name_idOTP').val($("#employee_Company_name_id").val());
					$("#employee_Company_name_idOTP").addClass('disableInputs');
					$('#employee_mobile_idOTP').val($("#employee_mobile_id").val());
					$("#employee_mobile_idOTP").addClass('disableInputs');
				}
			else
				{
					$('#referral_existing_resale_custOTP').show();
					$(".referred_by_group_emp").hide();
					$('#referral_Name_idOTP').val($("#referral_Name_id").val());
					$("#referral_Name_idOTP").addClass('disableInputs');
					$('#referral_Project_Name_idOTP').val($("#referral_Project_Name_id").val());
					$("#referral_Project_Name_idOTP").addClass('disableInputs');
					$('#referral_Mobile_No_idOTP').val($("#referral_Mobile_No_id").val());
					$("#referral_Mobile_No_idOTP").addClass('disableInputs');
					$('#referral_Email_ID_idOTP').val($("#referral_Email_ID_id").val());
					$("#referral_Email_ID_idOTP").addClass('disableInputs');
				}
		}
		
	}else if($("#hiddenEnquiryTypeOTP").val()=='O'){
		$("#isReferredByChannelPartnerRadioOTP"+$("#hiddenEnquiryTypeOTP").val()).prop("checked",true);
		$(".hideDirectTypeOTP").hide();
		$(".hideChannelPartnerTypeOTP").show();
		$("#enquirySourceTextDivOTP").show();
		$("#otherChannelPartnerNameOTP").val($("#otherChannelPartnerName").val());
		$("#otherChannelPartnerNameOTP").addClass('disableInputs');
		$("#otherChannelPartnerMobileOTP").val($("#otherChannelPartnerMobileNo").val());
		$("#otherChannelPartnerMobileOTP").addClass('disableInputs');
		$("#isReferredByChannelPartnerRadioOTPO").addClass('disableInputs');
		$('#isReferredByChannelPartnerInputOTP').val($("#isReferredByChannelPartnerInput").val());
		//isReferredByChannelPartnerRadioOTPO
		//isReferredByChannelPartner
	}
	$(".hideChannelPartnerTypeOTP").addClass('disableInputs');
//	var cpHS=$("#hiddenEnquiryType").val();
	var cpHS=$("#hiddenEnquiryTypeOTP").val();
	//alert($('label[labelName="isReferredByChannelPartner"][value="'+cpHS+'"]').trigger("click"));
	$("div.sourceColOTP").hide();
	$("#isReferredByChannelPartnerOTP"+cpHS).show();
	
	$('#enquiryform_div').show();
	$('#cpdotp_div').hide();
	$("#isReferredByChannelPartnerRadioOTP"+cpHS).prop("checked",true);
	$("#isReferredByChannelPartnerRadioOTP"+cpHS).trigger("click");
}


/*function searchReferralType(myRadio) {
    alert('New value: ' + myRadio.value);
    $("#referralSearchBy").empty();
    var txt="";
//    var btn_fun="";
    if(myRadio.value=="mobile_no")
    	{
    		txt="Please Enter Mobile No.";
//    		btn_fun="getDataWithMobile(this)";
    	}
    else if(myRadio.value=="pan_no")
    	{
    		txt="Please Enter PAN";
//    		btn_fun="getDataWithPAN(this)";
    	}
    else if(myRadio.value=="referral_code")
    	{
    		txt="Please Enter Referral Code";
//    		btn_fun="getDataWithReferralCode(this)";
    	}
    	
    var txt="<input type='text' id='input_pan_mobile' placeholder='"+txt+"' oninput='this.value = this.value.toUpperCase()'>";
    var btn_html="<button onclick=getCommonReferralSearch(this)>Search</button>";
    $("#referralSearchBy").append(txt+btn_html);

}*/

/* Referral New Changes Starting*/
/* Requested By Prakash Idnani
 * Change Date: 29th December 2022*/

function getCommonReferralSearch(e)
{
//Call getmethod
	$('#referral_table_id tbody').empty();
	var txl_html="";
	var urlTower = pageContext+"getContactByPANMobileReferral?common_input="+encodeURIComponent($('#input_pan_mobile').val());//Mobile or Pan or Referral Code
	$.getJSON(urlTower, function (data) {
			txl_html="<tr class='subHead'><th></th><th style='display:none'>sfid</th><th>Name</th><th>PAN</th><th>Project Name</th></tr>";
		$.each(data, function (index, value) {
			txl_html = txl_html+"<tr class='DTA'><td><input type='radio' name='referral_search' value='referral_code' onclick=''></td><td style='display:none'>"+value.contact_sfid+"</td><td>"+value.customer_name+"</td><td>"+value.propstrength__income_tax_permanent_account_no__c+"</td><td>"+value.Project_Name__c+"</td></tr>";
		});	
		if(data.length>0)
			$('#referral_table_id tbody').append(txl_html);
		else
			$('#referral_table_id tbody').append(txl_html+"<tr><td colspan='5' style='text-align:center;'>No records found...</td></tr>");
	}).done(function() {
	});
}

function getCommonLoyaltySearch(e)
{
//Call getmethod
	$('#loyalty_table_id tbody').empty();
	var txl_html="";
	var urlTower = pageContext+"getContactByPANMobileReferral?common_input="+encodeURIComponent($('#input_loyalty_pan_mobile').val());//Mobile or Pan or Referral Code
	$.getJSON(urlTower, function (data) {
			txl_html="<tr class='subHead'><th></th><th style='display:none'>sfid</th><th>Name</th><th>PAN</th><th>Project Name</th></tr>";
		$.each(data, function (index, value) {
			txl_html = txl_html+"<tr class='DTA1'><td><input type='radio' name='referral_search' value='referral_code' onclick=''></td><td style='display:none'>"+value.contact_sfid+"</td><td>"+value.customer_name+"</td><td>"+value.propstrength__income_tax_permanent_account_no__c+"</td><td>"+value.Project_Name__c+"</td></tr>";
		});	
		if(data.length>0)
			$('#loyalty_table_id tbody').append(txl_html);
		else
			$('#loyalty_table_id tbody').append(txl_html+"<tr><td colspan='5' style='text-align:center;'>No records found...</td></tr>");
	}).done(function() {
	});
}
/*
function getDataWithPAN(e)
{

}

function getDataWithReferralCode(e)
{

}*/

function sendOTPViaCall()
{	
	
	$(".whatsAppOtpBtn").prop('disabled', true);
	$(".otpInput_btn_Div").prop('disabled', true);
	
	$("#30_secnd_timer_div").show();
	var timeLeft = 10; 
	var elem = document.getElementById('30_secnd_timer_div');
	var timerId = setInterval(countdownWhatsApp, 1000);

	function countdownWhatsApp() {
	    if (timeLeft == -1) {
	        clearTimeout(timerId);
	        callEnableWhatsAppDiv();
	    } else { 
	        elem.innerHTML = "Receive an OTP shortly, or you can resend the OTP within <b>" + timeLeft + '</b> seconds via <i class="fa fa-comment" style="font-size: 18px; color: #656565; padding-left: 5px;"></i> SMS, a <i class="fa fa-phone" style="font-size: 18px; color: #004ad5; padding-left: 5px;"></i> Phone call, or <i class="fa fa-whatsapp" style="font-size: 18px; color: #00bd22; padding-left: 5px;"></i> WhatsApp';
	        timeLeft--;
	    }
	}

	function callEnableWhatsAppDiv() {
		//alert("After 10 Sec");
		$(".whatsAppOtpBtn").prop('disabled', false);
		$("#30_secnd_timer_div").hide();
		$(".otpInput_btn_Div").prop('disabled', false);
	}
	
	var countrycode = $("#countryCode").val();
	// Create a new FormData object
	var formData = new FormData();
	formData.append('countryCode', countrycode);
	formData.append('mobileno', $("#hiddenMobileNo").val());
	formData.append('projectsfid', $('.projectSfid').val());
	//formData.append('cpdirectname', 'johndoe@example.com');

	// Make the POST request
	$.ajax({
	  url: pageContext+'callvoiceCallForOTPSend',
	  type: 'POST',
	  //data: formData,
	  //processData: false,
	  //contentType: false,
	  data : JSON.stringify(Object.fromEntries(formData)),
	  dataType : 'json',
	  contentType: 'application/json',
	  success: function(response) {
	    console.log("Success:-"+response);
	  },
	  error: function(xhr, status, error) {
		  console.error("error:"+error);
	  }
	});
}
function sendOTPViaWhatsApp()
{
	$(".phoneCallOtpBtn").prop('disabled', true);
	$(".otpInput_btn_Div").prop('disabled', true);
	$("#30_secnd_timer_div").show();
	var timeLeft = 10; 
	var elem = document.getElementById('30_secnd_timer_div');
	var timerId = setInterval(countdownCallApp, 1000);

	function countdownCallApp() {
	    if (timeLeft == -1) {
	        clearTimeout(timerId);
	        callEnableCallAppDiv();
	    }
	    else { 
	        elem.innerHTML = "Receive an OTP shortly, or you can resend the OTP within <b>" + timeLeft + '</b> seconds via <i class="fa fa-comment" style="font-size: 18px; color: #656565; padding-left: 5px;"></i> SMS, a <i class="fa fa-phone" style="font-size: 18px; color: #004ad5; padding-left: 5px;"></i> Phone call, or <i class="fa fa-whatsapp" style="font-size: 18px; color: #00bd22; padding-left: 5px;"></i> WhatsApp';
	        timeLeft--;
	    }
	}

	function callEnableCallAppDiv() {
		//alert("After 10 Sec2357");
		$(".phoneCallOtpBtn").prop('disabled', false);
		$(".otpInput_btn_Div").prop('disabled', false);
		$("#30_secnd_timer_div").hide();
	}
	
	var countrycode = $("#countryCode").val();
	// Create a new FormData object
	var formData = new FormData();
	formData.append('countryCode', countrycode);
	formData.append('mobileno', $("#hiddenMobileNo").val());
	formData.append('projectsfid', $('.projectSfid').val());
	//formData.append('cpdirectname', 'johndoe@example.com');

	// Make the POST request
	$.ajax({
	  url: pageContext+'callwhatsappForOTPSend',
	  type: 'POST',
	  //data: formData,
	  //processData: false,
	  //contentType: false,
	  data : JSON.stringify(Object.fromEntries(formData)),
	  dataType : 'json',
	  contentType: 'application/json',
	  success: function(response) {
		  console.log("Success:-"+response);
	  },
	  error: function(xhr, status, error) {
	    console.error("error:"+error);
	  }
	});
}

$('body').on('load', function(event){
	//Default;
    $('.DTA').not(this).css('backgroundColor', "#FFF");
});

$(document).on('click', '.DTA', function (event) { 
    //Default again for all NOT-selected rows;
    $('.DTA').not(this).css('backgroundColor', "#FFF");
    $(this).css('backgroundColor', "#ADD8E6");   
    var currentRow=$(this).closest("tr"); 
    var col1=currentRow.find("td:eq(1)").html();
    var col2=currentRow.find("td:eq(2)").html();
    
    $('#contactreferral_id').val(col1);
    $('#contactreferral_name').val(col2);
});

/* Referral New Changes END*/
//Loyalty Existing customer select
$('body').on('load', function(event){
	//Default;
    $('.DTA1').not(this).css('backgroundColor', "#FFF");
});
$(document).on('click', '.DTA1', function (event) { 
    //Default again for all NOT-selected rows;
    $('.DTA1').not(this).css('backgroundColor', "#FFF");
    $(this).css('backgroundColor', "#ADD8E6");   
    var currentRow=$(this).closest("tr"); 
    var col1=currentRow.find("td:eq(1)").html();
    var col2=currentRow.find("td:eq(2)").html();
    
    $('#contactloyalty_id').val(col1);
    $('#contactloyalty_name').val(col2);
});

//Added By Satheesh for Get Typology List

function loadTypologyList()
{
	var txl_div="";
	var typologyList = pageContext+"gettypologylist/"+$('.projectSfid').val();//Mobile or Pan or Referral Code
	$.getJSON(typologyList, function (data) {
			//txl_html="<tr class='subHead'><th></th><th style='display:none'>sfid</th><th>Name</th><th>PAN</th><th>Mobile No.</th><th>Project Name</th></tr>";
		$.each(data, function (index, value) {
			//alert(value.name);
			txl_div=txl_div+"<label class='btn btn-primary'> <input type='radio' id='desiredUnitType"+value.order_position+"' class='desiredUnitType' name='enquiryReport.desiredUnitType' value='"+value.name+"'>"+value.name+"</label>"
			//txl_html = txl_html+"<tr class='DTA1'><td><input type='radio' name='referral_search' value='referral_code' onclick=''></td><td style='display:none'>"+value.contact_sfid+"</td><td>"+value.customer_name+"</td><td>"+value.propstrength__income_tax_permanent_account_no__c+"</td><td>"+value.mobile_number__c+"</td><td>"+value.Project_Name__c+"</td></tr>";
		});	
		$('#typology_master_div_id').append(txl_div);
	}).done(function() {
	});
	
	}

$('input[name="are_you_an_NRI__c"]').change(function() {
    if ($('#areYouAnNRINo').is(':checked')) {
        $('#country_as_international_proof_id').empty();
        $('#country_as_international_proof_id').html('<option value="India">India</option>');
    }else{ $('#country_as_international_proof_id').empty();
	$('#country_as_international_proof_id').html(`
			<option value="">--None--</option>
		    <option value="Afghanistan">Afghanistan</option>
		    <option value="Albania">Albania</option>
		    <option value="Algeria">Algeria</option>
		    <option value="Amer.Virgin Is.">Amer.Virgin Is.</option>
		    <option value="Andorra">Andorra</option>
		    <option value="Angola">Angola</option>
		    <option value="Anguilla">Anguilla</option>
		    <option value="Antarctica">Antarctica</option>
		    <option value="Antigua/Barbuda">Antigua/Barbuda</option>
		    <option value="Argentina">Argentina</option>
		    <option value="Armenia">Armenia</option>
		    <option value="Aruba">Aruba</option>
		    <option value="Australia">Australia</option>
		    <option value="Austria">Austria</option>
		    <option value="Azerbaijan">Azerbaijan</option>
		    <option value="Bahamas">Bahamas</option>
		    <option value="Bahrain">Bahrain</option>
		    <option value="Bangladesh">Bangladesh</option>
		    <option value="Barbados">Barbados</option>
		    <option value="Belarus">Belarus</option>
		    <option value="Belgium">Belgium</option>
		    <option value="Belize">Belize</option>
		    <option value="Benin">Benin</option>
		    <option value="Bermuda">Bermuda</option>
		    <option value="Bhutan">Bhutan</option>
		    <option value="Bolivia">Bolivia</option>
		    <option value="Bosnia and Herzegovina">Bosnia and Herzegovina</option>
		    <option value="Bosnia-Herz.">Bosnia-Herz.</option>
		    <option value="Botswana">Botswana</option>
		    <option value="Bouvet Islands">Bouvet Islands</option>
		    <option value="Brazil">Brazil</option>
		    <option value="Brit.Ind.Oc.Ter">Brit.Ind.Oc.Ter</option>
		    <option value="Brit.Virgin Is.">Brit.Virgin Is.</option>
		    <option value="Brunei Daruss.">Brunei Daruss.</option>
		    <option value="Bulgaria">Bulgaria</option>
		    <option value="Burkina Faso">Burkina Faso</option>
		    <option value="Burma">Burma</option>
		    <option value="Burundi">Burundi</option>
		    <option value="Cambodia">Cambodia</option>
		    <option value="Cameroon">Cameroon</option>
		    <option value="Canada">Canada</option>
		    <option value="Cape Verde">Cape Verde</option>
		    <option value="Caribbean Nations">Caribbean Nations</option>
		    <option value="Cayman Islands">Cayman Islands</option>
		    <option value="Chad">Chad</option>
		    <option value="Chile">Chile</option>
		    <option value="China">China</option>
		    <option value="Christmas Islnd">Christmas Islnd</option>
		    <option value="Coconut Islands">Coconut Islands</option>
		    <option value="Colombia">Colombia</option>
		    <option value="Comoros">Comoros</option>
		    <option value="Cook Islands">Cook Islands</option>
		    <option value="Costa Rica">Costa Rica</option>
		    <option value="Cote d'Ivoire">Cote d'Ivoire</option>
		    <option value="Croatia">Croatia</option>
		    <option value="Cuba">Cuba</option>
		    <option value="Cyprus">Cyprus</option>
		    <option value="Czech Republic">Czech Republic</option>
		    <option value="Dem. Rep. Congo">Dem. Rep. Congo</option>
		    <option value="Denmark">Denmark</option>
		    <option value="Djibouti">Djibouti</option>
		    <option value="Dominica">Dominica</option>
		    <option value="Dominican Republic">Dominican Republic</option>
		    <option value="East Timor">East Timor</option>
		    <option value="Ecuador">Ecuador</option>
		    <option value="Egypt">Egypt</option>
		    <option value="El Salvador">El Salvador</option>
		    <option value="Equatorial Guinea">Equatorial Guinea</option>
		    <option value="Eritrea">Eritrea</option>
		    <option value="Estonia">Estonia</option>
		    <option value="Ethiopia">Ethiopia</option>
		    <option value="Falkland Islnds">Falkland Islnds</option>
		    <option value="Faroe Islands">Faroe Islands</option>
		    <option value="Federated States of Micronesia">
		      Federated States of Micronesia
		    </option>
		    <option value="Fiji">Fiji</option>
		    <option value="Finland">Finland</option>
		    <option value="France">France</option>
		    <option value="French Guayana">French Guayana</option>
		    <option value="French Polynesia">French Polynesia</option>
		    <option value="French S.Territ">French S.Territ</option>
		    <option value="Gabon">Gabon</option>
		    <option value="Gambia">Gambia</option>
		    <option value="Georgia">Georgia</option>
		    <option value="Germany">Germany</option>
		    <option value="Ghana">Ghana</option>
		    <option value="Gibraltar">Gibraltar</option>
		    <option value="Greece">Greece</option>
		    <option value="Greenland">Greenland</option>
		    <option value="Grenada">Grenada</option>
		    <option value="Guadeloupe">Guadeloupe</option>
		    <option value="Guam">Guam</option>
		    <option value="Guatemala">Guatemala</option>
		    <option value="Guinea">Guinea</option>
		    <option value="Guinea-Bissau">Guinea-Bissau</option>
		    <option value="Guyana">Guyana</option>
		    <option value="Haiti">Haiti</option>
		    <option value="Heard/McDon.Isl">Heard/McDon.Isl</option>
		    <option value="Honduras">Honduras</option>
		    <option value="Hong Kong">Hong Kong</option>
		    <option value="Hungary">Hungary</option>
		    <option value="Iceland">Iceland</option>
		    <option value="India">India</option>
		    <option value="Indonesia">Indonesia</option>
		    <option value="Iran">Iran</option>
		    <option value="Iraq">Iraq</option>
		    <option value="Ireland">Ireland</option>
		    <option value="Israel">Israel</option>
		    <option value="Italy">Italy</option>
		    <option value="Jamaica">Jamaica</option>
		    <option value="Japan">Japan</option>
		    <option value="Jordan">Jordan</option>
		    <option value="Kazakhstan">Kazakhstan</option>
		    <option value="Kenya">Kenya</option>
		    <option value="Kiribati">Kiribati</option>
		    <option value="Korea">Korea</option>
		    <option value="Kuwait">Kuwait</option>
		    <option value="Kyrgyzstan">Kyrgyzstan</option>
		    <option value="Laos">Laos</option>
		    <option value="Latvia">Latvia</option>
		    <option value="Lebanon">Lebanon</option>
		    <option value="Lesotho">Lesotho</option>
		    <option value="Liberia">Liberia</option>
		    <option value="Libya">Libya</option>
		    <option value="Liechtenstein">Liechtenstein</option>
		    <option value="Lithuania">Lithuania</option>
		    <option value="Luxembourg">Luxembourg</option>
		    <option value="Macau">Macau</option>
		    <option value="Macedonia">Macedonia</option>
		    <option value="Madagascar">Madagascar</option>
		    <option value="Malawi">Malawi</option>
		    <option value="Malaysia">Malaysia</option>
		    <option value="Maldives">Maldives</option>
		    <option value="Mali">Mali</option>
		    <option value="Malta">Malta</option>
		    <option value="Marshall Islnds">Marshall Islnds</option>
		    <option value="Martinique">Martinique</option>
		    <option value="Mauretania">Mauretania</option>
		    <option value="Mauritius">Mauritius</option>
		    <option value="Mayotte">Mayotte</option>
		    <option value="Mexico">Mexico</option>
		    <option value="Micronesia">Micronesia</option>
		    <option value="Minor Outl.Isl.">Minor Outl.Isl.</option>
		    <option value="Moldova">Moldova</option>
		    <option value="Monaco">Monaco</option>
		    <option value="Mongolia">Mongolia</option>
		    <option value="Montserrat">Montserrat</option>
		    <option value="Morocco">Morocco</option>
		    <option value="Mozambique">Mozambique</option>
		    <option value="N.Mariana Islnd">N.Mariana Islnd</option>
		    <option value="Namibia">Namibia</option>
		    <option value="Nauru">Nauru</option>
		    <option value="Nepal">Nepal</option>
		    <option value="Netherlands">Netherlands</option>
		    <option value="Netherlands Antilles">Netherlands Antilles</option>
		    <option value="New Caledonia">New Caledonia</option>
		    <option value="New Zealand">New Zealand</option>
		    <option value="Nicaragua">Nicaragua</option>
		    <option value="Niger">Niger</option>
		    <option value="Nigeria">Nigeria</option>
		    <option value="Niue">Niue</option>
		    <option value="Norfolk Islands">Norfolk Islands</option>
		    <option value="North Korea">North Korea</option>
		    <option value="Norway">Norway</option>
		    <option value="Oman">Oman</option>
		    <option value="Orange">Orange</option>
		    <option value="Palau">Palau</option>
		    <option value="Palestine">Palestine</option>
		    <option value="Panama">Panama</option>
		    <option value="Pap. New Guinea">Pap. New Guinea</option>
		    <option value="Paraguay">Paraguay</option>
		    <option value="Peru">Peru</option>
		    <option value="Philippines">Philippines</option>
		    <option value="Pitcairn Islnds">Pitcairn Islnds</option>
		    <option value="Poland">Poland</option>
		    <option value="Portugal">Portugal</option>
		    <option value="Puerto Rico">Puerto Rico</option>
		    <option value="Qatar">Qatar</option>
		    <option value="Rep.of Congo">Rep.of Congo</option>
		    <option value="Reunion">Reunion</option>
		    <option value="Romania">Romania</option>
		    <option value="Russian Federation">Russian Federation</option>
		    <option value="Rwanda">Rwanda</option>
		    <option value="S. Sandwich Ins">S. Sandwich Ins</option>
		    <option value="S.Tome,Principe">S.Tome,Principe</option>
		    <option value="Saint Helena">Saint Helena</option>
		    <option value="Samoa">Samoa</option>
		    <option value="Samoa, America">Samoa, America</option>
		    <option value="San Marino">San Marino</option>
		    <option value="Saudi Arabia">Saudi Arabia</option>
		    <option value="Senegal">Senegal</option>
		    <option value="Serbia and Montenegro">Serbia and Montenegro</option>
		    <option value="Seychelles">Seychelles</option>
		    <option value="Sierra Leone">Sierra Leone</option>
		    <option value="Singapore">Singapore</option>
		    <option value="Slovakia">Slovakia</option>
		    <option value="Slovak Republic">Slovak Republic</option>
		    <option value="Slovenia">Slovenia</option>
		    <option value="Solomon Islands">Solomon Islands</option>
		    <option value="Somalia">Somalia</option>
		    <option value="South Africa">South Africa</option>
		    <option value="South Korea">South Korea</option>
		    <option value="Spain">Spain</option>
		    <option value="SriLanka">SriLanka</option>
		    <option value="St. Lucia">St. Lucia</option>
		    <option value="St.Pier,Miquel.">St.Pier,Miquel.</option>
		    <option value="St. Vincent">St. Vincent</option>
		    <option value="St Kitts&amp;Nevis">St Kitts&amp;Nevis</option>
		    <option value="Sudan">Sudan</option>
		    <option value="Sultanate of Oman">Sultanate of Oman</option>
		    <option value="Suriname">Suriname</option>
		    <option value="Svalbard">Svalbard</option>
		    <option value="Swaziland">Swaziland</option>
		    <option value="Sweden">Sweden</option>
		    <option value="Switzerland">Switzerland</option>
		    <option value="Syria">Syria</option>
		    <option value="Taiwan">Taiwan</option>
		    <option value="Tajikistan">Tajikistan</option>
		    <option value="Tanzania">Tanzania</option>
		    <option value="Thailand">Thailand</option>
		    <option value="Timor-Leste">Timor-Leste</option>
		    <option value="Togo">Togo</option>
		    <option value="Tokelau Islands">Tokelau Islands</option>
		    <option value="Tonga">Tonga</option>
		    <option value="Trinidad and Tobago">Trinidad and Tobago</option>
		    <option value="Tunisia">Tunisia</option>
		    <option value="Turkey">Turkey</option>
		    <option value="Turkmenistan">Turkmenistan</option>
		    <option value="Turksh Caicosin">Turksh Caicosin</option>
		    <option value="Tuvalu">Tuvalu</option>
		    <option value="Uganda">Uganda</option>
		    <option value="Ukraine">Ukraine</option>
		    <option value="United Arab Emirates">United Arab Emirates</option>
		    <option value="United Kingdom">United Kingdom</option>
		    <option value="Uruguay">Uruguay</option>
		    <option value="Uzbekistan">Uzbekistan</option>
		    <option value="Vanuatu">Vanuatu</option>
		    <option value="Vatican City">Vatican City</option>
		    <option value="Venezuela">Venezuela</option>
		    <option value="Vietnam">Vietnam</option>
		    <option value="Wallis,Futuna">Wallis,Futuna</option>
		    <option value="West Sahara">West Sahara</option>
		    <option value="Yemen">Yemen</option>
		    <option value="Yugoslavia">Yugoslavia</option>
		    <option value="Zimbabwe">Zimbabwe</option>
		    <option value="USA">USA</option>
		    <option value="South Sudan">South Sudan</option>`)
		    }
});